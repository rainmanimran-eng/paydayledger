package com.imran.paydayledger;

/**
 * THE Pro switch. This is the only setting you change to turn Pro on. See PRO_SWITCH.md first.
 *
 *   false  → No Pro anywhere: no "Go Pro" screen, no prices, no buy buttons, no Pro messages,
 *            no Google Play Billing code in the app at all. Free users get 1 active goal and no PDF report.
 *   true   → Pro is offered through Google Play Billing (one-time product "pro_unlock").
 *            The Gradle build reads this line and adds the Billing Library automatically.
 */
public final class ProConfig {
    public static final boolean PRO_ENABLED = false;

    /** Google Play product ID of the one-time Pro purchase (create it in Play Console). */
    public static final String PRODUCT_ID = "pro_unlock";

    private ProConfig() {}
}
