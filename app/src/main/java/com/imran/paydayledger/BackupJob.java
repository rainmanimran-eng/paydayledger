package com.imran.paydayledger;

import android.app.job.JobInfo;
import android.app.job.JobParameters;
import android.app.job.JobScheduler;
import android.app.job.JobService;
import android.content.ComponentName;
import android.content.Context;

/**
 * The weekly copy, run by Android's JobScheduler about once a day.
 * It saves a copy when the last one is a week old. No internet is needed or used.
 */
public class BackupJob extends JobService {
    static final int DAILY_CHECK = 7101;

    public static void scheduleDaily(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js == null) return;
        for (JobInfo j : js.getAllPendingJobs()) if (j.getId() == DAILY_CHECK) return;
        js.schedule(new JobInfo.Builder(DAILY_CHECK, new ComponentName(c, BackupJob.class))
                .setPeriodic(24L * 60 * 60 * 1000)
                .setPersisted(true)
                .build());
    }

    public static void cancel(Context c) {
        JobScheduler js = (JobScheduler) c.getSystemService(Context.JOB_SCHEDULER_SERVICE);
        if (js != null) js.cancel(DAILY_CHECK);
    }

    /** Turns the weekly copy on or off (and makes the first copy soon after it is switched on). */
    public static void setEnabled(Context c, boolean on) {
        Store.prefs(c).edit().putBoolean("weekly", on).apply();
        if (on) scheduleDaily(c); else cancel(c);
    }

    @Override
    public boolean onStartJob(final JobParameters params) {
        final Context c = getApplicationContext();
        if (!Store.weeklyDue(c)) return false;
        new Thread(new Runnable() {
            @Override public void run() {
                Store.saveWeeklyCopy(c);
                jobFinished(params, false);
            }
        }).start();
        return true;
    }

    @Override
    public boolean onStopJob(JobParameters params) { return true; }
}
