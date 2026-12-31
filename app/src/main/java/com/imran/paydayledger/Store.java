package com.imran.paydayledger;

import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Context;
import android.content.SharedPreferences;
import android.net.Uri;
import android.os.Build;
import android.util.AtomicFile;
import android.util.Base64;

import org.json.JSONArray;
import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.SecureRandom;
import java.util.Arrays;
import java.util.Comparator;
import java.util.Iterator;

import javax.crypto.Cipher;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.GCMParameterSpec;
import javax.crypto.spec.PBEKeySpec;
import javax.crypto.spec.SecretKeySpec;

/**
 * All data lives in the app's private "files" folder:
 *   files/ledger.json          the ledger (entries, goals, settings) — written atomically
 *   files/photos/<goalId>.jpg  goal photos
 *   files/local-copies/*.json  automatic copies: before-restore-*.json (saved before any restore or import)
 *                              and weekly-*.json (the weekly copy)
 * Android Auto Backup includes the files folder (see res/xml/backup_rules.xml).
 *
 * Backup files can be locked with a password (AES-256-GCM, key made from the password with PBKDF2).
 * Only the key is kept on the phone, in pl_secret.xml, which is left out of Android Auto Backup.
 */
public final class Store {
    public static final String APP_ID = "payday-ledger";
    static final int BACKUP_FORMAT = 1, LOCKED_FORMAT = 2;
    static final int KEEP_LOCAL_COPIES = 5, KEEP_WEEKLY_COPIES = 2;
    static final int PBKDF2_ROUNDS = 60000;

    private Store() {}

    public static SharedPreferences prefs(Context c) { return c.getSharedPreferences("pl", Context.MODE_PRIVATE); }
    /** The backup password key is kept apart and NOT auto-backed-up. */
    static SharedPreferences secretPrefs(Context c) { return c.getSharedPreferences("pl_secret", Context.MODE_PRIVATE); }

    static File ledgerFile(Context c) { return new File(c.getFilesDir(), "ledger.json"); }
    static File photoDir(Context c) { File d = new File(c.getFilesDir(), "photos"); d.mkdirs(); return d; }
    static File copyDir(Context c) { File d = new File(c.getFilesDir(), "local-copies"); d.mkdirs(); return d; }
    static File photoFile(Context c, String goalId) { return new File(photoDir(c), safe(goalId) + ".jpg"); }
    static String safe(String id) { return id == null ? "x" : id.replaceAll("[^A-Za-z0-9_-]", ""); }

    public static synchronized String loadLedger(Context c) {
        try {
            byte[] b = new AtomicFile(ledgerFile(c)).readFully();
            return new String(b, "UTF-8");
        } catch (IOException e) { return ""; }
    }

    public static synchronized boolean saveLedger(Context c, String json) {
        AtomicFile f = new AtomicFile(ledgerFile(c));
        FileOutputStream out = null;
        try {
            out = f.startWrite();
            out.write(json.getBytes("UTF-8"));
            f.finishWrite(out);
            return true;
        } catch (IOException e) {
            if (out != null) f.failWrite(out);
            return false;
        }
    }

    // ---------- photos ----------
    public static String photoDataUrl(Context c, String goalId) {
        File f = photoFile(c, goalId);
        if (!f.exists()) return "";
        try { return "data:image/jpeg;base64," + Base64.encodeToString(readAll(new FileInputStream(f)), Base64.NO_WRAP); }
        catch (IOException e) { return ""; }
    }

    // ---------- backup files ----------
    /** Builds the full backup (ledger + photos) as JSON, or null if there is nothing to back up yet. */
    public static String buildBackup(Context c) {
        try {
            String ledger = loadLedger(c);
            if (ledger.isEmpty()) return null;
            JSONObject root = new JSONObject();
            root.put("app", APP_ID);
            root.put("format", BACKUP_FORMAT);
            root.put("savedAt", System.currentTimeMillis());
            root.put("data", new JSONObject(ledger));
            JSONObject photos = new JSONObject();
            File[] list = photoDir(c).listFiles();
            if (list != null) for (File p : list) {
                if (!p.getName().endsWith(".jpg")) continue;
                photos.put(p.getName().replace(".jpg", ""), Base64.encodeToString(readAll(new FileInputStream(p)), Base64.NO_WRAP));
            }
            root.put("photos", photos);
            return root.toString();
        } catch (Exception e) { return null; }
    }

    /** Returns null if valid, "locked" if it needs a password, otherwise an error code. */
    public static String validate(String json) {
        try {
            JSONObject o = new JSONObject(json);
            if (!APP_ID.equals(o.optString("app"))) return "badfile";
            if (o.has("locked")) return "locked";
            if (o.optJSONObject("data") == null) return "badfile";
            return null;
        } catch (Exception e) { return "badfile"; }
    }

    public static JSONObject summary(String json) {
        JSONObject s = new JSONObject();
        try {
            JSONObject o = new JSONObject(json), data = o.getJSONObject("data");
            int n = 0;
            JSONObject months = data.optJSONObject("months");
            if (months != null) for (Iterator<String> it = months.keys(); it.hasNext(); ) {
                JSONArray a = months.optJSONArray(it.next());
                if (a != null) n += a.length();
            }
            JSONObject settings = data.optJSONObject("settings");
            JSONArray goals = settings == null ? null : settings.optJSONArray("goals");
            s.put("entries", n);
            s.put("goals", goals == null ? 0 : goals.length());
            s.put("savedAt", o.optLong("savedAt", 0));
        } catch (Exception ignored) {}
        return s;
    }

    /** Replaces all data with the backup. A copy of the current data is saved on the phone first. */
    public static synchronized String applyBackup(Context c, String json) {
        String bad = validate(json);
        if (bad != null) return bad;
        try {
            saveLocalCopy(c);
            JSONObject o = new JSONObject(json);
            if (!saveLedger(c, o.getJSONObject("data").toString())) return "io";
            File[] old = photoDir(c).listFiles();
            if (old != null) for (File p : old) p.delete();
            JSONObject photos = o.optJSONObject("photos");
            if (photos != null) for (Iterator<String> it = photos.keys(); it.hasNext(); ) {
                String id = it.next();
                FileOutputStream out = new FileOutputStream(photoFile(c, id));
                out.write(Base64.decode(photos.getString(id), Base64.DEFAULT));
                out.close();
            }
            return null;
        } catch (Exception e) { return "io"; }
    }

    // ---------- what the backup page shows ----------
    static void markBackup(Context c, String kind) {
        prefs(c).edit().putLong("lastBackup", System.currentTimeMillis()).putString("lastKind", kind).apply();
    }

    public static String status(Context c) {
        JSONObject o = new JSONObject();
        try {
            o.put("last", prefs(c).getLong("lastBackup", 0));
            o.put("kind", prefs(c).getString("lastKind", "file"));
            o.put("hasPassword", hasPassword(c));
            o.put("weekly", prefs(c).getBoolean("weekly", true));
        } catch (Exception ignored) {}
        return o.toString();
    }

    // ---------- password lock ----------
    public static boolean hasPassword(Context c) { return secretPrefs(c).contains("key"); }

    static byte[] deriveKey(String password, byte[] salt, int rounds) throws Exception {
        SecretKeyFactory f = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA1");
        return f.generateSecret(new PBEKeySpec(password.toCharArray(), salt, rounds, 256)).getEncoded();
    }

    /** Saves the key made from the password (not the password itself). */
    public static boolean setPassword(Context c, String password) {
        try {
            byte[] salt = new byte[16];
            new SecureRandom().nextBytes(salt);
            byte[] key = deriveKey(password, salt, PBKDF2_ROUNDS);
            secretPrefs(c).edit()
                    .putString("salt", Base64.encodeToString(salt, Base64.NO_WRAP))
                    .putString("key", Base64.encodeToString(key, Base64.NO_WRAP))
                    .putInt("rounds", PBKDF2_ROUNDS).commit();
            return true;
        } catch (Exception e) { return false; }
    }

    public static void clearPassword(Context c) { secretPrefs(c).edit().clear().commit(); }

    /** Locks a backup with the saved key, if a password is set. Otherwise returns it unchanged. */
    static String lockIfNeeded(Context c, String json) {
        if (json == null || !hasPassword(c)) return json;
        try {
            SharedPreferences sp = secretPrefs(c);
            byte[] key = Base64.decode(sp.getString("key", ""), Base64.NO_WRAP);
            byte[] iv = new byte[12];
            new SecureRandom().nextBytes(iv);
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.ENCRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, iv));
            byte[] enc = ci.doFinal(json.getBytes("UTF-8"));
            JSONObject o = new JSONObject();
            o.put("app", APP_ID);
            o.put("format", LOCKED_FORMAT);
            o.put("savedAt", System.currentTimeMillis());
            JSONObject lk = new JSONObject();
            lk.put("cipher", "AES-256-GCM");
            lk.put("kdf", "PBKDF2WithHmacSHA1");
            lk.put("rounds", sp.getInt("rounds", PBKDF2_ROUNDS));
            lk.put("salt", sp.getString("salt", ""));
            lk.put("iv", Base64.encodeToString(iv, Base64.NO_WRAP));
            o.put("locked", lk);
            o.put("data", Base64.encodeToString(enc, Base64.NO_WRAP));
            return o.toString();
        } catch (Exception e) { return null; }
    }

    /** Opens a locked backup. Returns the plain backup JSON, or null if the password is wrong. */
    public static String unlock(String json, String password) {
        try {
            JSONObject o = new JSONObject(json), lk = o.getJSONObject("locked");
            byte[] key = deriveKey(password, Base64.decode(lk.getString("salt"), Base64.NO_WRAP), lk.optInt("rounds", PBKDF2_ROUNDS));
            Cipher ci = Cipher.getInstance("AES/GCM/NoPadding");
            ci.init(Cipher.DECRYPT_MODE, new SecretKeySpec(key, "AES"), new GCMParameterSpec(128, Base64.decode(lk.getString("iv"), Base64.NO_WRAP)));
            return new String(ci.doFinal(Base64.decode(o.getString("data"), Base64.NO_WRAP)), "UTF-8");
        } catch (Exception e) { return null; }
    }

    /** The backup as it should be written to a file: locked when a password is set. */
    public static String backupForFile(Context c) { return lockIfNeeded(c, buildBackup(c)); }

    static String fileName(String prefix) {
        return prefix + new java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).format(new java.util.Date()) + ".json";
    }

    /** Writes the backup into the cache folder for the share menu. Returns the file name, or null. */
    public static String writeShareFile(Context c) {
        String json = backupForFile(c);
        if (json == null) return null;
        try {
            File dir = new File(c.getCacheDir(), "share");
            dir.mkdirs();
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) f.delete();
            String name = fileName("payday-ledger-backup-");
            FileOutputStream out = new FileOutputStream(new File(dir, name));
            out.write(json.getBytes("UTF-8"));
            out.close();
            return name;
        } catch (IOException e) { return null; }
    }

    // ---------- weekly copy ----------
    static final long WEEK = 7L * 24 * 60 * 60 * 1000;

    public static boolean weeklyDue(Context c) {
        return prefs(c).getBoolean("weekly", true) && System.currentTimeMillis() - prefs(c).getLong("weeklyLast", 0) >= WEEK - 60L * 60 * 1000;
    }

    /** Saves this week's copy on the phone, and (Android 10 and newer) in Documents/PaydayLedger so it survives an uninstall. */
    public static synchronized boolean saveWeeklyCopy(Context c) {
        String plain = buildBackup(c);
        if (plain == null) return false;
        try {
            FileOutputStream out = new FileOutputStream(new File(copyDir(c), "weekly-" + System.currentTimeMillis() + ".json"));
            out.write(plain.getBytes("UTF-8"));
            out.close();
        } catch (IOException e) { return false; }
        int weekly = 0;
        for (File f : sortedCopies(c)) if (f.getName().startsWith("weekly-") && ++weekly > KEEP_WEEKLY_COPIES) f.delete();
        String locked = lockIfNeeded(c, plain);
        if (locked != null) writeDocumentsCopy(c, locked);
        prefs(c).edit().putLong("weeklyLast", System.currentTimeMillis()).apply();
        markBackup(c, "weekly");
        return true;
    }

    /** Documents/PaydayLedger/payday-ledger-weekly.json through MediaStore (no storage permission needed on Android 10+). */
    static void writeDocumentsCopy(Context c, String json) {
        if (Build.VERSION.SDK_INT < 29) return;
        ContentResolver cr = c.getContentResolver();
        String saved = prefs(c).getString("docsUri", "");
        try {
            if (!saved.isEmpty()) {
                OutputStream out = cr.openOutputStream(Uri.parse(saved), "wt");
                if (out != null) { out.write(json.getBytes("UTF-8")); out.close(); return; }
            }
        } catch (Exception ignored) { /* the file was deleted or moved: make a new one */ }
        try {
            ContentValues v = new ContentValues();
            v.put("_display_name", "payday-ledger-weekly.json");
            v.put("mime_type", "application/json");
            v.put("relative_path", "Documents/" + prefs(c).getString("str_native_weekly_folder", "PaydayLedger"));
            Uri uri = cr.insert(Uri.parse("content://media/external/file"), v);
            if (uri == null) return;
            OutputStream out = cr.openOutputStream(uri, "wt");
            if (out == null) return;
            out.write(json.getBytes("UTF-8"));
            out.close();
            prefs(c).edit().putString("docsUri", uri.toString()).apply();
        } catch (Exception ignored) {}
    }

    // ---------- local safety copies ----------
    public static synchronized void saveLocalCopy(Context c) {
        String b = buildBackup(c);
        if (b == null) return;
        try {
            FileOutputStream out = new FileOutputStream(new File(copyDir(c), "before-restore-" + System.currentTimeMillis() + ".json"));
            out.write(b.getBytes("UTF-8"));
            out.close();
        } catch (IOException ignored) {}
        int n = 0;
        for (File f : sortedCopies(c)) if (f.getName().startsWith("before-restore-") && ++n > KEEP_LOCAL_COPIES) f.delete();
    }

    static File[] sortedCopies(Context c) {
        File[] all = copyDir(c).listFiles();
        if (all == null) return new File[0];
        Arrays.sort(all, new Comparator<File>() {
            @Override public int compare(File a, File b) { return Long.compare(b.lastModified(), a.lastModified()); }
        });
        return all;
    }

    public static String listLocalCopies(Context c) {
        JSONArray a = new JSONArray();
        for (File f : sortedCopies(c)) {
            try { JSONObject o = new JSONObject(); o.put("name", f.getName()); o.put("time", f.lastModified()); o.put("kind", f.getName().startsWith("weekly-") ? "weekly" : "before"); a.put(o); }
            catch (Exception ignored) {}
        }
        return a.toString();
    }

    public static String restoreLocalCopy(Context c, String name) {
        File f = new File(copyDir(c), new File(name).getName());
        if (!f.exists()) return "notfound";
        try { return applyBackup(c, new String(readAll(new FileInputStream(f)), "UTF-8")); }
        catch (IOException e) { return "io"; }
    }

    public static byte[] readAll(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream bo = new ByteArrayOutputStream();
            byte[] buf = new byte[16384];
            int n;
            while ((n = in.read(buf)) > 0) {
                bo.write(buf, 0, n);
                if (bo.size() > 50 * 1024 * 1024) throw new IOException("too big");
            }
            return bo.toByteArray();
        } finally { in.close(); }
    }
}
