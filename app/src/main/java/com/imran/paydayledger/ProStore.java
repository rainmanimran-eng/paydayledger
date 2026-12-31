package com.imran.paydayledger;

/**
 * What the app needs from the Pro purchase system. The real implementation (pro/BillingPro.java, using
 * Google Play Billing) is only compiled into the app when ProConfig.PRO_ENABLED is true.
 */
public interface ProStore {
    interface Listener {
        /** state: price | purchased | pending | restored | notfound | error | refresh */
        void onProEvent(String state, String price);
    }

    /** Connect to Google Play and re-check existing purchases. Called on every app start. */
    void start();

    /** Localised price from Google Play, or "" if not loaded yet. */
    String price();

    void buy();

    /** "Restore purchase" button: checks Google Play for an earlier purchase on this Google account. */
    void restore();

    void stop();
}
