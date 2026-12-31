# Turning Pro on

Pro is fully built but **switched off**. While it is off, the app contains no billing library, makes no Google Play Billing calls, and shows nothing about Pro, prices or payments. Free users get everything except the PDF report and the extra colour themes. Since version 3.0, **any number of savings goals is free for everyone** (owner decision, Nov 2026).

Only switch it on **after you have written approval from your employer** to earn money from the app.

---

## 1. The switch (one line)

Open `app/src/main/java/com/imran/paydayledger/ProConfig.java` and change:

```java
public static final boolean PRO_ENABLED = false;
```
to
```java
public static final boolean PRO_ENABLED = true;
```

That's the only change. The Gradle build reads this line and then automatically:
- adds Google Play Billing Library 9.1.0 (`com.android.billingclient:billing`)
- compiles `app/src/pro/java/.../BillingPro.java` (the purchase code)

Also raise `versionCode` in `app/build.gradle` by 1 (Play needs a higher number for every upload).

> Build with **Android Studio** (Build → Generate Signed App Bundle). The offline script `tools/build-offline.sh` never includes Pro.

## 2. What Pro contains

| Pro | Free (forever) |
|---|---|
| (none: more goals became free in 3.0) | Everything else: payday, any number of goals, payday split, stats, what-if, sent home, languages, all backups, reminders |
| Monthly PDF report (Plan → Settings → PDF report; uses Android's "Save as PDF") | |
| Extra colour themes (Sea blue, Sand, Berry) | |
| No ads, ever (there are no ads today; `isPro()` is the hook if ads are added later) | |

How it behaves when on:
- **Go Pro screen** (Plan → Settings → Payday Ledger Pro → See Pro), in all 4 languages, with the benefits and the **local price from Google Play**.
- A free user who taps a Pro feature sees a short friendly message with a "See Pro" button. Logging an expense or income is never interrupted.
- Purchases are **acknowledged immediately** after success (Google refunds unacknowledged purchases after 3 days). If acknowledging fails because the phone is offline, it is retried on the next app start.
- Existing purchases are **checked on every app start**, so Pro comes back after a reinstall or on a new phone with the same Google account. A refunded purchase turns Pro off again.
- **Restore purchase** button on the Go Pro screen.
- `isPro` is stored on the phone, so Pro keeps working offline.
- Pending payments (e.g. cash at a shop) show "Payment is waiting" and Pro turns on when Google confirms.

## 3. Play Console setup

1. **Payments profile**: Play Console → *Settings* → *Payments profile*. Create/link a merchant payments profile (name, address, bank account for payouts). This is required before you can sell anything.
2. **Upload a build that contains billing** (Google requires this before you can create products): switch `PRO_ENABLED = true`, build a signed App Bundle, upload it to **Testing → Internal testing**, and roll it out to internal testers.
3. **Create the product**: *Monetize with Play* → *Products* → *One-time products* → **Create one-time product**
   - Product ID: **`pro_unlock`** (must match exactly; it cannot be changed later)
   - Name: "Payday Ledger Pro", description: e.g. "PDF reports and colour themes. One payment."
   - Add a purchase option: **Buy**, set the price (Play converts it into local prices for each country; you can adjust QAR, BDT, INR, PHP manually).
   - **Activate** the product.
4. Update your **Data safety** form if needed (purchases are handled by Google Play; the app does not collect payment info).
5. The store listing will show "In-app purchases" automatically.

## 4. Testing purchases without paying

1. Play Console → *Settings* → **License testing** → add the Gmail address(es) you will test with. Set "License response" to *RESPOND_NORMALLY*.
2. Add the same accounts as testers on the **Internal testing** track and open the opt-in link on the test phone.
3. Install the app **from the Play Store testing link** (billing does not work on a sideloaded APK that Play doesn't know about).
4. In the app: Plan → Settings → *See Pro* → *Get Pro*. The Google Play sheet shows **"Test card, always approves"**. Choose it: no money is charged.
5. Check each case:
   - [ ] Price shows in the button (from Play, in local currency)
   - [ ] After buying: "Thank you! Pro is on.", themes and PDF work
   - [ ] Play Console → *Order management*: the test order shows as **acknowledged** (not refunded after 3 days)
   - [ ] Uninstall → reinstall from Play → Pro is back on start, without tapping anything
   - [ ] On a second phone with the same Google account: *Restore purchase* → "Your Pro purchase is back."
   - [ ] Airplane mode → Pro still on
   - [ ] Test card **"Slow test card, approves after a few minutes"** → "Payment is waiting", then Pro turns on
   - [ ] Test card **"Test card, always declines"** → error message, app keeps working
   - [ ] Refund the test order in Order management → next app start, Pro turns off
6. Test purchases on license-testing accounts are free and are cancelled automatically after a few minutes for subscriptions; one-time test purchases can be refunded from Order management so you can test again.

## 5. Switching Pro off again

Set `PRO_ENABLED = false` and release a new version. People who already bought keep their data; no Pro features or payment UI are shown while it is off.


> Note for 3.0: the Pro sheet no longer lists "more than one goal" as a Pro benefit, because goals are free. Before switching Pro on, decide what Pro should offer and update the `pro_*` texts in `app/src/main/assets/i18n/*.js`.
