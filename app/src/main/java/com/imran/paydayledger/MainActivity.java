package com.imran.paydayledger;

import android.app.Activity;
import android.content.Context;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Color;
import android.graphics.Matrix;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.print.PrintAttributes;
import android.print.PrintManager;
import android.view.ViewGroup;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

import org.json.JSONObject;

import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.lang.reflect.InvocationHandler;
import java.lang.reflect.Method;
import java.lang.reflect.Proxy;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends Activity implements ProStore.Listener {
    static final int REQ_PHOTO = 12, REQ_EXPORT = 13, REQ_IMPORT = 14, REQ_NOTIFY = 21;

    private WebView web;
    private final ExecutorService bg = Executors.newSingleThreadExecutor();
    private ProStore pro;
    private String photoGoalId, pendingExport, pendingImport, pendingLocked, pendingOpen;
    private boolean pageReady;
    private WebView printView;
    private JSONObject strings = new JSONObject();

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        FrameLayout root = new FrameLayout(this);
        root.setFitsSystemWindows(true);           // keeps content clear of status bar, nav bar and keyboard
        root.setBackgroundColor(isDark() ? Color.parseColor("#12171D") : Color.parseColor("#F5F6F7"));
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);            // only needed to read data saved by version 1 (migration)
        s.setAllowFileAccess(true);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "Android");
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, String url) {
                Uri u = Uri.parse(url);
                if ("file".equals(u.getScheme())) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) {}
                return true;
            }
            @Override
            public void onPageFinished(WebView v, String url) {
                pageReady = true;
                sendPendingOpen();
            }
        });
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);
        registerPredictiveBack();
        if (state != null) web.restoreState(state);
        else web.loadUrl("file:///android_asset/index.html");

        if (Store.prefs(this).getBoolean("weekly", true)) BackupJob.scheduleDaily(this);
        ReminderReceiver.schedule(this);
        readOpenExtra(getIntent());
        if (ProConfig.PRO_ENABLED) {
            pro = loadPro();
            if (pro != null) pro.start();          // re-checks purchases on every app start
        }
    }

    /** Loads pro/BillingPro only when Pro is switched on. With PRO_ENABLED = false it is never touched. */
    private ProStore loadPro() {
        try {
            Class<?> k = Class.forName("com.imran.paydayledger.pro.BillingPro");
            return (ProStore) k.getConstructor(Activity.class, ProStore.Listener.class).newInstance(this, this);
        } catch (Throwable t) {
            return null;
        }
    }

    /** A payday notification opens the app straight at "add salary". */
    void readOpenExtra(Intent i) {
        if (i != null && i.getStringExtra("open") != null) { pendingOpen = i.getStringExtra("open"); i.removeExtra("open"); }
    }

    void sendPendingOpen() {
        if (pendingOpen == null || !pageReady) return;
        String to = pendingOpen;
        pendingOpen = null;
        send("open", obj("to", to));
    }

    @Override
    protected void onNewIntent(Intent i) {
        super.onNewIntent(i);
        readOpenExtra(i);
        sendPendingOpen();
    }

    @Override
    protected void onResume() {
        super.onResume();
        send("resume", "{}");
    }

    @Override
    protected void onDestroy() {
        if (pro != null) pro.stop();
        bg.shutdown();
        super.onDestroy();
    }

    boolean isDark() {
        return (getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES;
    }

    @Override
    protected void onSaveInstanceState(Bundle out) {
        super.onSaveInstanceState(out);
        web.saveState(out);
    }

    // ---------- back button ----------
    @Override
    public void onBackPressed() { handleBack(); }

    void handleBack() {
        web.evaluateJavascript("(window.__appBack&&window.__appBack())?'1':'0'", new ValueCallback<String>() {
            @Override public void onReceiveValue(String handled) {
                if (handled == null || !handled.contains("1")) finish();
            }
        });
    }

    /** Android 13+ predictive back. Done by reflection so the same code also builds against older SDKs. */
    private void registerPredictiveBack() {
        if (Build.VERSION.SDK_INT < 33) return;
        try {
            Object dispatcher = Activity.class.getMethod("getOnBackInvokedDispatcher").invoke(this);
            Class<?> cb = Class.forName("android.window.OnBackInvokedCallback");
            Object callback = Proxy.newProxyInstance(cb.getClassLoader(), new Class<?>[]{cb}, new InvocationHandler() {
                @Override public Object invoke(Object p, Method m, Object[] a) {
                    if ("onBackInvoked".equals(m.getName())) { handleBack(); return null; }
                    if ("hashCode".equals(m.getName())) return System.identityHashCode(p);
                    if ("equals".equals(m.getName())) return p == a[0];
                    if ("toString".equals(m.getName())) return "PaydayBack";
                    return null;
                }
            });
            dispatcher.getClass().getMethod("registerOnBackInvokedCallback", int.class, cb).invoke(dispatcher, 0, callback);
        } catch (Throwable ignored) {}
    }

    // ---------- talking to the web side ----------
    void send(final String type, final String json) {
        runOnUiThread(new Runnable() {
            @Override public void run() {
                if (web != null) web.evaluateJavascript("window.__native&&window.__native(" + JSONObject.quote(type) + "," + JSONObject.quote(json) + ")", null);
            }
        });
    }

    static String obj(String... kv) {
        JSONObject o = new JSONObject();
        try { for (int i = 0; i + 1 < kv.length; i += 2) o.put(kv[i], kv[i + 1]); } catch (Exception ignored) {}
        return o.toString();
    }

    String str(String key, String fallback) { return strings.optString(key, fallback); }

    @Override
    public void onProEvent(String state, String price) { send("pro", obj("state", state, "price", price == null ? "" : price)); }

    // ---------- results from system screens ----------
    @Override
    protected void onActivityResult(int req, int res, Intent data) {
        super.onActivityResult(req, res, data);
        if (req == REQ_PHOTO) {
            final String goalId = photoGoalId;
            if (res != RESULT_OK || data == null || data.getData() == null) { send("photo", obj("ok", "", "error", "cancelled")); return; }
            final Uri uri = data.getData();
            bg.execute(new Runnable() { @Override public void run() {
                boolean ok = savePhoto(uri, goalId);
                send("photo", ok ? "{\"ok\":true,\"goalId\":" + JSONObject.quote(goalId) + "}" : obj("ok", "", "error", "photo"));
            }});
        } else if (req == REQ_EXPORT) {
            final String json = pendingExport;
            pendingExport = null;
            if (res != RESULT_OK || data == null || json == null) { send("file", obj("state", "error", "code", "cancelled")); return; }
            final Uri uri = data.getData();
            bg.execute(new Runnable() { @Override public void run() {
                try {
                    OutputStream out = getContentResolver().openOutputStream(uri, "wt");
                    out.write(json.getBytes("UTF-8"));
                    out.close();
                    Store.markBackup(MainActivity.this, "file");
                    send("file", obj("state", "exported"));
                } catch (Exception e) { send("file", obj("state", "error", "code", "io")); }
            }});
        } else if (req == REQ_IMPORT) {
            if (res != RESULT_OK || data == null) { send("file", obj("state", "error", "code", "cancelled")); return; }
            final Uri uri = data.getData();
            bg.execute(new Runnable() { @Override public void run() {
                try {
                    String json = new String(Store.readAll(getContentResolver().openInputStream(uri)), "UTF-8");
                    String bad = Store.validate(json);
                    if ("locked".equals(bad)) { pendingLocked = json; send("file", obj("state", "needPassword")); return; }
                    if (bad != null) { send("file", obj("state", "error", "code", bad)); return; }
                    readyToImport(json);
                } catch (Exception e) { send("file", obj("state", "error", "code", "io")); }
            }});
        }
    }

    /** A valid, unlocked backup: ask the user to confirm before replacing their data. */
    void readyToImport(String json) {
        try {
            pendingImport = json;
            JSONObject o = new JSONObject();
            o.put("state", "importRead");
            o.put("summary", Store.summary(json));
            send("file", o.toString());
        } catch (Exception e) { send("file", obj("state", "error", "code", "io")); }
    }

    /** Shrinks the picked photo (max 1000 px), fixes its rotation and saves it as the goal's photo. */
    boolean savePhoto(Uri uri, String goalId) {
        try {
            BitmapFactory.Options o = new BitmapFactory.Options();
            o.inJustDecodeBounds = true;
            InputStream in = getContentResolver().openInputStream(uri);
            BitmapFactory.decodeStream(in, null, o);
            in.close();
            int sample = 1;
            while (Math.max(o.outWidth, o.outHeight) / (sample * 2) >= 1000) sample *= 2;
            BitmapFactory.Options o2 = new BitmapFactory.Options();
            o2.inSampleSize = sample;
            in = getContentResolver().openInputStream(uri);
            Bitmap b = BitmapFactory.decodeStream(in, null, o2);
            in.close();
            if (b == null) return false;
            float scale = Math.min(1f, 1000f / Math.max(b.getWidth(), b.getHeight()));
            Matrix m = new Matrix();
            m.postScale(scale, scale);
            int rot = exifRotation(uri);
            if (rot != 0) m.postRotate(rot);
            Bitmap out = Bitmap.createBitmap(b, 0, 0, b.getWidth(), b.getHeight(), m, true);
            FileOutputStream fo = new FileOutputStream(Store.photoFile(this, goalId));
            out.compress(Bitmap.CompressFormat.JPEG, 82, fo);
            fo.close();
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    int exifRotation(Uri uri) {
        if (Build.VERSION.SDK_INT < 24) return 0;
        try {
            InputStream in = getContentResolver().openInputStream(uri);
            Class<?> k = Class.forName("android.media.ExifInterface");
            Object exif = k.getConstructor(InputStream.class).newInstance(in);
            int ori = (Integer) k.getMethod("getAttributeInt", String.class, int.class).invoke(exif, "Orientation", 1);
            in.close();
            return ori == 6 ? 90 : ori == 3 ? 180 : ori == 8 ? 270 : 0;
        } catch (Throwable t) { return 0; }
    }

    /** Android 13+ asks before an app may show notifications. */
    void askNotificationPermission() {
        if (Build.VERSION.SDK_INT < 33) return;
        final String perm = "android.permission.POST_NOTIFICATIONS";
        runOnUiThread(new Runnable() { @Override public void run() {
            if (checkSelfPermission(perm) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[]{perm}, REQ_NOTIFY);
        }});
    }

    // ---------- the bridge the web side calls (window.Android) ----------
    class Bridge {
        final Context c = MainActivity.this;

        @JavascriptInterface public boolean isDark() { return MainActivity.this.isDark(); }
        @JavascriptInterface public String loadData() { return Store.loadLedger(c); }
        @JavascriptInterface public String saveData(String json) { return Store.saveLedger(c, json) ? "ok" : "error"; }
        @JavascriptInterface public String getLang() { return Store.prefs(c).getString("lang", ""); }
        @JavascriptInterface public void setLang(String code) { Store.prefs(c).edit().putString("lang", code).apply(); }
        @JavascriptInterface public void setStrings(String json) {
            try {
                strings = new JSONObject(json);
                // keep a copy for texts shown while the app is closed (payday reminders, the weekly-copy folder name)
                android.content.SharedPreferences.Editor e = Store.prefs(c).edit();
                for (java.util.Iterator<String> it = strings.keys(); it.hasNext(); ) { String k = it.next(); e.putString("str_" + k, strings.optString(k)); }
                e.apply();
            } catch (Exception ignored) {}
        }
        @JavascriptInterface public String appVersion() {
            try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionName; } catch (Exception e) { return ""; }
        }
        @JavascriptInterface public void openStore() {
            runOnUiThread(new Runnable() { @Override public void run() {
                try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("market://details?id=" + getPackageName()))); }
                catch (Exception e) {
                    try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse("https://play.google.com/store/apps/details?id=" + getPackageName()))); } catch (Exception ignored) {}
                }
            }});
        }

        // payday reminders
        @JavascriptInterface public void setReminders(String json) {
            try {
                JSONObject o = new JSONObject(json);
                int day = o.optInt("day", 0);
                boolean before = o.optBoolean("before", true), on = o.optBoolean("on", true);
                ReminderReceiver.save(c, day, before, on);
                if (day > 0 && (before || on)) askNotificationPermission();
            } catch (Exception ignored) {}
        }

        // photos
        @JavascriptInterface public String getPhoto(String goalId) { return Store.photoDataUrl(c, goalId); }
        @JavascriptInterface public void deletePhoto(String goalId) { Store.photoFile(c, goalId).delete(); }
        @JavascriptInterface public void pickPhoto(final String goalId) {
            runOnUiThread(new Runnable() { @Override public void run() {
                photoGoalId = goalId;
                Intent i = new Intent(Intent.ACTION_GET_CONTENT);
                i.setType("image/*");
                i.addCategory(Intent.CATEGORY_OPENABLE);
                try { startActivityForResult(Intent.createChooser(i, str("native_pick_photo", "Choose a photo")), REQ_PHOTO); }
                catch (Exception e) { send("photo", obj("ok", "", "error", "photo")); }
            }});
        }

        // CSV
        @JavascriptInterface public void shareCsv(final String filename, final String csv) {
            runOnUiThread(new Runnable() { @Override public void run() {
                Intent i = new Intent(Intent.ACTION_SEND);
                i.setType("text/plain");
                i.putExtra(Intent.EXTRA_SUBJECT, filename);
                i.putExtra(Intent.EXTRA_TEXT, csv);
                startActivity(Intent.createChooser(i, str("native_share_csv", "Export entries")));
            }});
        }

        // backup status, password, weekly copy
        @JavascriptInterface public String backupStatus() { return Store.status(c); }
        @JavascriptInterface public String setBackupPassword(String pw) { return pw != null && pw.length() >= 4 && Store.setPassword(c, pw) ? "ok" : "error"; }
        @JavascriptInterface public void clearBackupPassword() { Store.clearPassword(c); }
        @JavascriptInterface public void setWeekly(boolean on) { BackupJob.setEnabled(c, on); }

        // backup file
        @JavascriptInterface public void exportBackup() {
            final String json = Store.backupForFile(c);
            if (json == null) { send("file", obj("state", "error", "code", "io")); return; }
            runOnUiThread(new Runnable() { @Override public void run() {
                pendingExport = json;
                Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("application/json");
                i.putExtra(Intent.EXTRA_TITLE, Store.fileName("payday-ledger-backup-"));
                try { startActivityForResult(i, REQ_EXPORT); } catch (Exception e) { send("file", obj("state", "error", "code", "io")); }
            }});
        }
        /** Opens the share menu (WhatsApp, email, Quick Share…) with the backup file. */
        @JavascriptInterface public void shareBackup() {
            bg.execute(new Runnable() { @Override public void run() {
                final String name = Store.writeShareFile(c);
                if (name == null) { send("file", obj("state", "error", "code", "io")); return; }
                runOnUiThread(new Runnable() { @Override public void run() {
                    Uri u = BackupFileProvider.uriFor(name);
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("application/json");
                    i.putExtra(Intent.EXTRA_STREAM, u);
                    i.putExtra(Intent.EXTRA_SUBJECT, name);
                    i.setClipData(android.content.ClipData.newRawUri(name, u));
                    i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                    try {
                        startActivity(Intent.createChooser(i, str("native_share_backup", "Share backup file")));
                        Store.markBackup(c, "share");
                        send("file", obj("state", "shared"));
                    } catch (Exception e) { send("file", obj("state", "error", "code", "io")); }
                }});
            }});
        }
        /** The user typed the password for a locked backup they picked. */
        @JavascriptInterface public void unlockImport(final String pw) {
            final String locked = pendingLocked;
            if (locked == null) return;
            bg.execute(new Runnable() { @Override public void run() {
                String plain = Store.unlock(locked, pw);
                if (plain == null) { send("file", obj("state", "badPassword")); return; }
                pendingLocked = null;
                String bad = Store.validate(plain);
                if (bad != null) { send("file", obj("state", "error", "code", bad)); return; }
                readyToImport(plain);
            }});
        }
        @JavascriptInterface public void importBackup() {
            runOnUiThread(new Runnable() { @Override public void run() {
                Intent i = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                i.addCategory(Intent.CATEGORY_OPENABLE);
                i.setType("*/*");
                try { startActivityForResult(i, REQ_IMPORT); } catch (Exception e) { send("file", obj("state", "error", "code", "io")); }
            }});
        }
        @JavascriptInterface public void applyImport() {
            final String json = pendingImport;
            pendingImport = null;
            if (json == null) return;
            bg.execute(new Runnable() { @Override public void run() {
                String err = Store.applyBackup(c, json);
                send("file", err == null ? obj("state", "restored") : obj("state", "error", "code", err));
            }});
        }
        @JavascriptInterface public String listLocalCopies() { return Store.listLocalCopies(c); }
        @JavascriptInterface public void restoreLocalCopy(final String name) {
            bg.execute(new Runnable() { @Override public void run() {
                String err = Store.restoreLocalCopy(c, name);
                send("file", err == null ? obj("state", "restored") : obj("state", "error", "code", err));
            }});
        }

        // Pro (everything below answers "off" while ProConfig.PRO_ENABLED is false)
        @JavascriptInterface public boolean proEnabled() { return ProConfig.PRO_ENABLED && pro != null; }
        @JavascriptInterface public boolean isPro() { return ProConfig.PRO_ENABLED && pro != null && Store.prefs(c).getBoolean("isPro", false); }
        @JavascriptInterface public String proPrice() { return pro == null ? "" : pro.price(); }
        @JavascriptInterface public void proBuy() { if (pro != null) pro.buy(); }
        @JavascriptInterface public void proRestore() { if (pro != null) pro.restore(); }
        @JavascriptInterface public void printReport(final String html, final String title) {
            if (!isPro()) return;
            runOnUiThread(new Runnable() { @Override public void run() {
                printView = new WebView(MainActivity.this);
                printView.setWebViewClient(new WebViewClient() {
                    @Override public void onPageFinished(WebView v, String url) {
                        PrintManager pm = (PrintManager) getSystemService(Context.PRINT_SERVICE);
                        pm.print(title, v.createPrintDocumentAdapter(title), new PrintAttributes.Builder().setMediaSize(PrintAttributes.MediaSize.ISO_A4).build());
                    }
                });
                printView.loadDataWithBaseURL(null, html, "text/html", "UTF-8", null);
            }});
        }
    }
}
