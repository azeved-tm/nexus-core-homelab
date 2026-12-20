#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
sdk=${ANDROID_SDK_ROOT:-${ANDROID_HOME:?Defina ANDROID_HOME}}
tools=${BUILD_TOOLS:-"$sdk/build-tools/36.0.0"}
jar="$sdk/platforms/android-36/android.jar"
export PATH="$tools:$PATH"
: "${NEXUS_KEYSTORE:?Defina NEXUS_KEYSTORE fora do projeto}"
: "${NEXUS_PASS:?Defina NEXUS_PASS no ambiente}"
key_alias=${NEXUS_ALIAS:-nexus-test}
out=${1:-"$PWD/NEXUS-CORE-Android.apk"}
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
mkdir "$tmp/classes" "$tmp/dex"
python3 pack.py
aapt2 compile --dir app/src/main/res -o "$tmp/res.zip"
aapt2 link -I "$jar" --manifest app/src/main/AndroidManifest.xml -A app/src/main/assets -o "$tmp/base.apk" "$tmp/res.zip"
javac -encoding UTF-8 -source 8 -target 8 -bootclasspath "$jar" -classpath "$tools/core-lambda-stubs.jar" \
  -d "$tmp/classes" app/src/main/java/io/github/azevedtm/nexuscore/*.java
d8 --min-api 26 --lib "$jar" --output "$tmp/dex" "$tmp/classes/io/github/azevedtm/nexuscore/"*.class
zip -q -j "$tmp/base.apk" "$tmp/dex/classes.dex"
zipalign -f -p 4 "$tmp/base.apk" "$tmp/aligned.apk"
apksigner sign --ks "$NEXUS_KEYSTORE" --ks-key-alias "$key_alias" --ks-pass env:NEXUS_PASS \
  --key-pass env:NEXUS_PASS --v4-signing-enabled false --out "$out" "$tmp/aligned.apk"
apksigner verify --verbose "$out"
zipalign -c 4 "$out"
aapt2 dump badging "$out" | head -n 6 || true
