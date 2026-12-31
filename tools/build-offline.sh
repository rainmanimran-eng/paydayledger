#!/bin/bash
# Builds a signed test APK WITHOUT Gradle/Android Studio (uses Ubuntu's android-sdk packages:
#   apt install aapt apksigner zipalign dalvik-exchange android-sdk-platform-23).
# Use Android Studio / Gradle for the Play Store build (see README.md). This build never includes Pro/billing code.
set -eo pipefail
cd "$(dirname "$0")/.."
ROOT=$PWD; M=app/src/main; OUT=build-offline
SDK=/usr/lib/android-sdk; BT=$(ls -d $SDK/build-tools/*|tail -1); JAR=$SDK/platforms/android-23/android.jar
VERSION_CODE=${VERSION_CODE:-3}; VERSION_NAME=${VERSION_NAME:-3.0}
rm -rf $OUT && mkdir -p $OUT/gen $OUT/classes $OUT/dex
# Manifest for the old platform tools: add package + SDK levels, drop attributes android-23 doesn't know
# (they only matter on Android 12+/13+, and the code handles both cases).
sed -e "s#<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\">#<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\" package=\"com.imran.paydayledger\" android:versionCode=\"$VERSION_CODE\" android:versionName=\"$VERSION_NAME\">\n    <uses-sdk android:minSdkVersion=\"23\" android:targetSdkVersion=\"34\"/>#" \
    -e '/android:dataExtractionRules=/d' -e '/android:enableOnBackInvokedCallback=/d' -e '/android:roundIcon=/d' $M/AndroidManifest.xml > $OUT/AndroidManifest.xml
mkdir -p $OUT/res && cp -r $M/res/* $OUT/res/ && rm -f $OUT/res/xml/data_extraction_rules.xml
aapt package -f -m -J $OUT/gen -M $OUT/AndroidManifest.xml -S $OUT/res -I $JAR
javac -source 8 -target 8 -nowarn -Xlint:-options -bootclasspath $JAR -classpath $JAR -d $OUT/classes \
    $OUT/gen/com/imran/paydayledger/R.java $M/java/com/imran/paydayledger/*.java
$BT/dx --dex --output=$OUT/dex/classes.dex $OUT/classes
aapt package -f -M $OUT/AndroidManifest.xml -S $OUT/res -A $M/assets -I $JAR -F $OUT/unsigned.apk
(cd $OUT/dex && aapt add ../unsigned.apk classes.dex >/dev/null)
zipalign -f -p 4 $OUT/unsigned.apk $OUT/aligned.apk
[ -f keystore.properties ] || { echo "Missing keystore.properties (see keystore.properties.example)"; exit 1; }
KS_PASS=$(grep ^storePassword keystore.properties|cut -d= -f2-); KEY_PASS=$(grep ^keyPassword keystore.properties|cut -d= -f2-); KS_ALIAS=$(grep ^keyAlias keystore.properties|cut -d= -f2-); KS_FILE=$(grep ^storeFile keystore.properties|cut -d= -f2-)
apksigner sign --ks "$KS_FILE" --ks-key-alias "$KS_ALIAS" --ks-pass pass:"$KS_PASS" --key-pass pass:"$KEY_PASS" --out $OUT/PaydayLedger.apk $OUT/aligned.apk
apksigner verify $OUT/PaydayLedger.apk && echo "OK: $OUT/PaydayLedger.apk"
