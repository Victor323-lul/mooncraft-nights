#!/usr/bin/env bash
# Compila MoonCraft Nights en un APK sin Gradle (aapt2 + javac + d8 + apksigner)
set -euo pipefail
cd "$(dirname "$0")"

SDK="${ANDROID_HOME:-$HOME/Android/Sdk}"
BT="$SDK/build-tools/34.0.0"
PLATFORM="$SDK/platforms/android-34/android.jar"
OUT=build
rm -rf "$OUT" && mkdir -p "$OUT"/{res_compiled,gen,classes,dex,apk}

# Ícono pixel-art generado
python3 tools/make_icon.py android/res/drawable/icon.png

echo "[1/6] Compilando recursos..."
"$BT/aapt2" compile --dir android/res -o "$OUT/res_compiled/res.zip"

echo "[2/6] Enlazando manifiesto y assets..."
mkdir -p "$OUT/assets" && cp -r www "$OUT/assets/www"
"$BT/aapt2" link -o "$OUT/apk/unsigned.apk" -I "$PLATFORM" \
  --manifest android/AndroidManifest.xml --java "$OUT/gen" \
  -A "$OUT/assets" "$OUT/res_compiled/res.zip" --auto-add-overlay

echo "[3/6] Compilando Java..."
javac --release 8 -nowarn -Xlint:-options -classpath "$PLATFORM" -d "$OUT/classes" \
  $(find android/src "$OUT/gen" -name '*.java')

echo "[4/6] Convirtiendo a DEX..."
"$BT/d8" --release --min-api 21 --lib "$PLATFORM" --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')
(cd "$OUT/dex" && zip -q -u ../apk/unsigned.apk classes.dex)

echo "[5/6] Alineando..."
"$BT/zipalign" -f -p 4 "$OUT/apk/unsigned.apk" "$OUT/apk/aligned.apk"

echo "[6/6] Firmando..."
KS=tools/debug.keystore
if [ ! -f "$KS" ]; then
  keytool -genkeypair -keystore "$KS" -storepass android -keypass android -alias mooncraft \
    -keyalg RSA -keysize 2048 -validity 10000 -dname "CN=MoonCraft Nights" >/dev/null 2>&1
fi
"$BT/apksigner" sign --ks "$KS" --ks-pass pass:android --key-pass pass:android \
  --out MoonCraftNights.apk "$OUT/apk/aligned.apk"
"$BT/apksigner" verify MoonCraftNights.apk
echo "✅ APK listo: $(pwd)/MoonCraftNights.apk ($(du -h MoonCraftNights.apk | cut -f1))"
