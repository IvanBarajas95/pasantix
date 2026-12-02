#!/usr/bin/env bash
# Ejecuta las pruebas JUnit de la lógica móvil en la JVM (sin emulador).
# En Android Studio: clic derecho sobre app/src/test/java > Run 'Tests in ...'
set -euo pipefail
RAIZ="$(cd "$(dirname "$0")/.." && pwd)"
CP="/usr/share/java/junit4.jar:/usr/share/java/hamcrest-core.jar:/usr/share/java/com.android.json.jar"
SALIDA=$(mktemp -d)
M="$RAIZ/app/src/main/java/co/edu/sena/pasantix/movil"
javac -nowarn -encoding UTF-8 -d "$SALIDA" -cp "$CP" "$M"/modelo/*.java "$M"/logica/*.java \
  "$M"/datos/Repositorio.java "$M"/datos/ExcepcionRepositorio.java "$M"/datos/DemoRepositorio.java \
  "$M"/datos/ApiRepositorio.java "$RAIZ"/app/src/test/java/co/edu/sena/pasantix/movil/*.java
java -cp "$SALIDA:$CP" org.junit.runner.JUnitCore \
  co.edu.sena.pasantix.movil.ValidadorTest co.edu.sena.pasantix.movil.FormateadorTest \
  co.edu.sena.pasantix.movil.DemoRepositorioTest co.edu.sena.pasantix.movil.ApiRepositorioIntegracionTest
