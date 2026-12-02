#!/usr/bin/env bash
# ==================================================================
# construir_apk.sh - Compila un APK firmado SIN Gradle, usando las
# herramientas de línea de comandos del Android SDK:
#   aapt (recursos) -> javac (Java 8) -> dx (bytecode Dalvik)
#   -> zipalign (alineación) -> apksigner (firma v1 + v2).
# Uso: ./construir_apk.sh <carpeta_app> <paquete> <versionCode> <versionName> <salida.apk> <keystore>
# En Android Studio NO se usa este script: basta con Build > Build APK(s).
# ==================================================================
set -euo pipefail
APP="$1"; PAQUETE="$2"; VCODE="$3"; VNAME="$4"; SALIDA="$5"; LLAVES="$6"
SDK_JAR=/usr/lib/android-sdk/platforms/android-23/android.jar
TMP=$(mktemp -d)
trap 'rm -rf "$TMP"' EXIT

# El manifiesto de Android Studio no lleva "package" (se define en build.gradle);
# aquí se agrega para que aapt sepa el paquete, la versión y los SDK.
sed "s#<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\">#<manifest xmlns:android=\"http://schemas.android.com/apk/res/android\" package=\"$PAQUETE\" android:versionCode=\"$VCODE\" android:versionName=\"$VNAME\">\n    <uses-sdk android:minSdkVersion=\"21\" android:targetSdkVersion=\"34\" />#" \
  "$APP/src/main/AndroidManifest.xml" > "$TMP/AndroidManifest.xml"

mkdir -p "$TMP/gen" "$TMP/obj" "$TMP/bin"
echo "1/5 Generando R.java con aapt..."
aapt package -f -m -J "$TMP/gen" -M "$TMP/AndroidManifest.xml" -S "$APP/src/main/res" -I "$SDK_JAR"

echo "2/5 Compilando Java (nivel 8) contra android.jar API 23..."
find "$APP/src/main/java" "$TMP/gen" -name "*.java" > "$TMP/fuentes.txt"
javac -nowarn -Xlint:-options -encoding UTF-8 -source 8 -target 8 -bootclasspath "$SDK_JAR" -d "$TMP/obj" @"$TMP/fuentes.txt"

echo "3/5 Convirtiendo a bytecode Dalvik (classes.dex)..."
/usr/lib/android-sdk/build-tools/debian/dx --dex --min-sdk-version=21 --output="$TMP/bin/classes.dex" "$TMP/obj"

echo "4/5 Empaquetando y alineando..."
aapt package -f -M "$TMP/AndroidManifest.xml" -S "$APP/src/main/res" -I "$SDK_JAR" -F "$TMP/sin_firmar.apk"
(cd "$TMP/bin" && aapt add "$TMP/sin_firmar.apk" classes.dex > /dev/null)
zipalign -f -p 4 "$TMP/sin_firmar.apk" "$TMP/alineado.apk"

echo "5/5 Firmando el APK..."
apksigner sign --ks "$LLAVES" --ks-pass pass:Pasantix2026 --ks-key-alias pasantix --out "$SALIDA" "$TMP/alineado.apk"
apksigner verify --print-certs "$SALIDA" | head -2
echo "✅ APK listo: $SALIDA ($(du -h "$SALIDA" | cut -f1))"
