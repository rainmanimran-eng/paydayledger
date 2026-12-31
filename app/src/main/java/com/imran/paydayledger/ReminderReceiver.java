package com.imran.paydayledger;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;

import java.util.Calendar;

/**
 * Payday reminders. Two daily alarms check the date:
 *  - 9:00 AM: "It's payday!" when today is payday
 *  - 7:00 PM: "Payday is tomorrow" when tomorrow is payday
 * A payday of 29-31 moves to the last day in shorter months. Also re-schedules after a phone restart or an app update.
 * Notification texts come from the app's string files (saved by MainActivity.setStrings), so they follow the chosen language.
 */
public class ReminderReceiver extends BroadcastReceiver {
    static final String ACT_ON = "com.imran.paydayledger.REMIND_ON";
    static final String ACT_BEFORE = "com.imran.paydayledger.REMIND_BEFORE";
    static final String CHANNEL = "payday";
    static final int FLAGS = PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE;

    public static void save(Context c, int day, boolean before, boolean on) {
        Store.prefs(c).edit().putInt("remDay", day).putBoolean("remBefore", before).putBoolean("remOn", on).apply();
        schedule(c);
    }

    static PendingIntent pi(Context c, String action, int code) {
        Intent i = new Intent(c, ReminderReceiver.class);
        i.setAction(action);
        return PendingIntent.getBroadcast(c, code, i, FLAGS);
    }

    public static void schedule(Context c) {
        AlarmManager am = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        if (am == null) return;
        SharedPreferences p = Store.prefs(c);
        int day = p.getInt("remDay", 0);
        PendingIntent on = pi(c, ACT_ON, 1), before = pi(c, ACT_BEFORE, 2);
        am.cancel(on);
        am.cancel(before);
        if (day <= 0) return;
        if (p.getBoolean("remOn", true)) am.setInexactRepeating(AlarmManager.RTC_WAKEUP, next(9), AlarmManager.INTERVAL_DAY, on);
        if (p.getBoolean("remBefore", true)) am.setInexactRepeating(AlarmManager.RTC_WAKEUP, next(19), AlarmManager.INTERVAL_DAY, before);
    }

    /** The next time the clock shows hour:00 */
    static long next(int hour) {
        Calendar k = Calendar.getInstance();
        k.set(Calendar.HOUR_OF_DAY, hour);
        k.set(Calendar.MINUTE, 0);
        k.set(Calendar.SECOND, 0);
        k.set(Calendar.MILLISECOND, 0);
        if (k.getTimeInMillis() <= System.currentTimeMillis()) k.add(Calendar.DAY_OF_MONTH, 1);
        return k.getTimeInMillis();
    }

    /** Is the given date a payday? */
    static boolean isPayday(Calendar k, int day) {
        return k.get(Calendar.DAY_OF_MONTH) == Math.min(day, k.getActualMaximum(Calendar.DAY_OF_MONTH));
    }

    @Override
    public void onReceive(Context c, Intent intent) {
        String a = intent.getAction();
        if (a == null) return;
        if (Intent.ACTION_BOOT_COMPLETED.equals(a) || "android.intent.action.MY_PACKAGE_REPLACED".equals(a)) {
            schedule(c);
            if (Store.prefs(c).getBoolean("weekly", true)) BackupJob.scheduleDaily(c);
            return;
        }
        SharedPreferences p = Store.prefs(c);
        int day = p.getInt("remDay", 0);
        if (day <= 0) return;
        Calendar k = Calendar.getInstance();
        String today = k.get(Calendar.YEAR) + "-" + k.get(Calendar.DAY_OF_YEAR);
        if (ACT_ON.equals(a)) {
            if (!p.getBoolean("remOn", true) || !isPayday(k, day) || today.equals(p.getString("remShownOn", ""))) return;
            p.edit().putString("remShownOn", today).apply();
            notify(c, 1, p.getString("str_native_rem_on_title", "It's payday!"), p.getString("str_native_rem_on_text", "Add your salary and put your savings aside first."), true);
        } else if (ACT_BEFORE.equals(a)) {
            Calendar tomorrow = (Calendar) k.clone();
            tomorrow.add(Calendar.DAY_OF_MONTH, 1);
            if (!p.getBoolean("remBefore", true) || !isPayday(tomorrow, day) || today.equals(p.getString("remShownBefore", ""))) return;
            p.edit().putString("remShownBefore", today).apply();
            notify(c, 2, p.getString("str_native_rem_before_title", "Payday is tomorrow"), p.getString("str_native_rem_before_text", "Plan what you will put aside first."), false);
        }
    }

    static void notify(Context c, int id, String title, String text, boolean openSalary) {
        NotificationManager nm = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        if (nm == null) return;
        Intent open = new Intent(c, MainActivity.class);
        open.setFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        if (openSalary) open.putExtra("open", "salary");
        PendingIntent tap = PendingIntent.getActivity(c, 10 + id, open, FLAGS);
        Notification.Builder b = builder(c, nm);
        b.setSmallIcon(R.drawable.ic_notify)
                .setContentTitle(title)
                .setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setColor(0xFF33414F)
                .setAutoCancel(true)
                .setContentIntent(tap);
        try { nm.notify(id, b.build()); } catch (Exception ignored) { /* notifications are switched off */ }
    }

    /** Android 8+ needs a notification channel. Done by reflection so the code still builds against API 23. */
    static Notification.Builder builder(Context c, NotificationManager nm) {
        if (Build.VERSION.SDK_INT >= 26) {
            try {
                Class<?> chc = Class.forName("android.app.NotificationChannel");
                Object ch = chc.getConstructor(String.class, CharSequence.class, int.class)
                        .newInstance(CHANNEL, Store.prefs(c).getString("str_native_channel", "Payday reminders"), 3);
                NotificationManager.class.getMethod("createNotificationChannel", chc).invoke(nm, ch);
                return (Notification.Builder) Notification.Builder.class.getConstructor(Context.class, String.class).newInstance(c, CHANNEL);
            } catch (Throwable ignored) {}
        }
        return new Notification.Builder(c);
    }
}
