package com.imran.paydayledger.pro;

import android.app.Activity;
import android.content.SharedPreferences;

import com.android.billingclient.api.AcknowledgePurchaseParams;
import com.android.billingclient.api.AcknowledgePurchaseResponseListener;
import com.android.billingclient.api.BillingClient;
import com.android.billingclient.api.BillingClientStateListener;
import com.android.billingclient.api.BillingFlowParams;
import com.android.billingclient.api.BillingResult;
import com.android.billingclient.api.PendingPurchasesParams;
import com.android.billingclient.api.ProductDetails;
import com.android.billingclient.api.ProductDetailsResponseListener;
import com.android.billingclient.api.Purchase;
import com.android.billingclient.api.PurchasesResponseListener;
import com.android.billingclient.api.PurchasesUpdatedListener;
import com.android.billingclient.api.QueryProductDetailsParams;
import com.android.billingclient.api.QueryProductDetailsResult;
import com.android.billingclient.api.QueryPurchasesParams;
import com.imran.paydayledger.ProConfig;
import com.imran.paydayledger.ProStore;
import com.imran.paydayledger.Store;

import java.util.Collections;
import java.util.List;

/**
 * Google Play Billing (Billing Library 8+/9 API) for the one-time, non-consumable product "pro_unlock".
 * Only compiled when ProConfig.PRO_ENABLED = true (see app/build.gradle and PRO_SWITCH.md).
 *  - Purchases are acknowledged immediately (Google refunds unacknowledged ones after 3 days).
 *  - Existing purchases are checked on every app start, so Pro survives reinstalls and new phones.
 *  - isPro is stored on the phone so Pro keeps working offline.
 */
public class BillingPro implements ProStore, PurchasesUpdatedListener {
    private final Activity activity;
    private final Listener listener;
    private final SharedPreferences prefs;
    private BillingClient client;
    private ProductDetails details;
    private String price = "";
    private boolean ready;

    public BillingPro(Activity activity, Listener listener) {
        this.activity = activity;
        this.listener = listener;
        this.prefs = Store.prefs(activity);
    }

    @Override
    public void start() {
        client = BillingClient.newBuilder(activity)
                .setListener(this)
                .enablePendingPurchases(PendingPurchasesParams.newBuilder().enableOneTimeProducts().build())
                .enableAutoServiceReconnection()
                .build();
        connect(false);
    }

    private void connect(final boolean userAskedRestore) {
        client.startConnection(new BillingClientStateListener() {
            @Override public void onBillingSetupFinished(BillingResult r) {
                ready = r.getResponseCode() == BillingClient.BillingResponseCode.OK;
                if (!ready) { if (userAskedRestore) listener.onProEvent("error", ""); return; }
                loadDetails();
                checkPurchases(userAskedRestore);
            }
            @Override public void onBillingServiceDisconnected() { ready = false; }
        });
    }

    private void loadDetails() {
        QueryProductDetailsParams params = QueryProductDetailsParams.newBuilder()
                .setProductList(Collections.singletonList(QueryProductDetailsParams.Product.newBuilder()
                        .setProductId(ProConfig.PRODUCT_ID)
                        .setProductType(BillingClient.ProductType.INAPP)
                        .build()))
                .build();
        client.queryProductDetailsAsync(params, new ProductDetailsResponseListener() {
            @Override public void onProductDetailsResponse(BillingResult r, QueryProductDetailsResult result) {
                if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) return;
                List<ProductDetails> list = result.getProductDetailsList();
                if (list == null || list.isEmpty()) return;
                details = list.get(0);
                ProductDetails.OneTimePurchaseOfferDetails offer = details.getOneTimePurchaseOfferDetails();
                if (offer != null) {
                    price = offer.getFormattedPrice();
                    listener.onProEvent("price", price);
                }
            }
        });
    }

    /** Asks Google Play which purchases this Google account owns. Runs on every app start and on "Restore purchase". */
    private void checkPurchases(final boolean userAsked) {
        client.queryPurchasesAsync(QueryPurchasesParams.newBuilder().setProductType(BillingClient.ProductType.INAPP).build(),
                new PurchasesResponseListener() {
                    @Override public void onQueryPurchasesResponse(BillingResult r, List<Purchase> purchases) {
                        if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) {
                            if (userAsked) listener.onProEvent("error", "");
                            return;   // keep the stored isPro: no internet must not switch Pro off
                        }
                        boolean owned = false;
                        for (Purchase p : purchases) {
                            if (p.getProducts().contains(ProConfig.PRODUCT_ID) && p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                                owned = true;
                                acknowledge(p);
                            }
                        }
                        boolean was = prefs.getBoolean("isPro", false);
                        setPro(owned);   // a refunded purchase turns Pro off again
                        if (userAsked) listener.onProEvent(owned ? "restored" : "notfound", "");
                        else if (was != owned) listener.onProEvent("refresh", "");
                    }
                });
    }

    private void acknowledge(Purchase p) {
        if (p.isAcknowledged()) return;
        client.acknowledgePurchase(AcknowledgePurchaseParams.newBuilder().setPurchaseToken(p.getPurchaseToken()).build(),
                new AcknowledgePurchaseResponseListener() {
                    @Override public void onAcknowledgePurchaseResponse(BillingResult r) {
                        // If this fails (no internet), the next app start acknowledges it again — well inside Google's 3 days.
                    }
                });
    }

    private void setPro(boolean on) { prefs.edit().putBoolean("isPro", on).apply(); }

    @Override public String price() { return price; }

    @Override
    public void buy() {
        activity.runOnUiThread(new Runnable() {
            @Override public void run() {
                if (!ready || details == null) {
                    listener.onProEvent("error", "");
                    if (client != null && !ready) connect(false); else if (client != null) loadDetails();
                    return;
                }
                BillingFlowParams params = BillingFlowParams.newBuilder()
                        .setProductDetailsParamsList(Collections.singletonList(
                                BillingFlowParams.ProductDetailsParams.newBuilder().setProductDetails(details).build()))
                        .build();
                BillingResult r = client.launchBillingFlow(activity, params);
                if (r.getResponseCode() == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) checkPurchases(true);
                else if (r.getResponseCode() != BillingClient.BillingResponseCode.OK) listener.onProEvent("error", "");
            }
        });
    }

    @Override
    public void onPurchasesUpdated(BillingResult r, List<Purchase> purchases) {
        int code = r.getResponseCode();
        if (code == BillingClient.BillingResponseCode.OK && purchases != null) {
            for (Purchase p : purchases) {
                if (!p.getProducts().contains(ProConfig.PRODUCT_ID)) continue;
                if (p.getPurchaseState() == Purchase.PurchaseState.PURCHASED) {
                    acknowledge(p);              // immediately after success
                    setPro(true);
                    listener.onProEvent("purchased", "");
                } else if (p.getPurchaseState() == Purchase.PurchaseState.PENDING) {
                    listener.onProEvent("pending", "");
                }
            }
        } else if (code == BillingClient.BillingResponseCode.ITEM_ALREADY_OWNED) {
            checkPurchases(true);
        } else if (code != BillingClient.BillingResponseCode.USER_CANCELED) {
            listener.onProEvent("error", "");
        }
    }

    @Override
    public void restore() {
        if (client == null) { start(); return; }
        if (ready) checkPurchases(true); else connect(true);
    }

    @Override
    public void stop() { if (client != null) client.endConnection(); }
}
