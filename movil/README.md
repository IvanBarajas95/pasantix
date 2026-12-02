# Pasantix Móvil (Android)

App Android del aprendiz: **inicia sesión, busca ofertas de pasantía, se postula y revisa el estado** de sus postulaciones. Consume la **misma API REST** del proyecto web (`../backend`).

| Dato | Valor |
|---|---|
| Paquete | `co.edu.sena.pasantix.movil` |
| Lenguaje | Java 8 (sin librerías externas) |
| SDK | mínimo 21 (Android 5.0) · objetivo 34 (Android 14) |
| APK | `Pasantix_Movil_v1.0.0.apk` (firmado, v1 + v2) |

## Capas y paquetes
| Paquete | Capa | Contenido |
|---|---|---|
| `modelo` | Modelo | `Oferta`, `Postulacion`, `Usuario`, `RegistroAprendiz` |
| `logica` | Lógica | `Validador`, `Formateador` (Java puro, probado con JUnit) |
| `datos` | Acceso a datos | `Repositorio` (interfaz), `ApiRepositorio`, `DemoRepositorio`, `GestorSesion`, `ProveedorRepositorio` |
| `ui` | Presentación | 7 actividades, 2 adaptadores y `EjecutorTareas` |

## Modos de datos (pantalla *Configuración del servidor*)
- **Modo demostración** (por defecto): datos de ejemplo, funciona sin servidor.
- **API real**: apaga el modo demo y escribe la dirección:
  - Emulador de Android Studio: `http://10.0.2.2:3000/api`
  - Celular en la misma red Wi-Fi: `http://IP-DE-TU-PC:3000/api` (ver la IP con `ipconfig`).

Usuario de prueba: `laura.gomez@soy.sena.edu.co` · `Pasantix2026*`

## Compilar
- **Android Studio:** *File > Open* → carpeta `movil` → *Build > Build App Bundle(s) / APK(s) > Build APK(s)*.
- **Línea de comandos (Linux, sin Gradle):** `herramientas/construir_apk.sh` (aapt → javac → dx → zipalign → apksigner).

## Pruebas
- `herramientas/probar_logica.sh` o, en Android Studio, clic derecho en `app/src/test/java` → *Run Tests*.
- 20 pruebas JUnit: `ValidadorTest` (5), `FormateadorTest` (4), `DemoRepositorioTest` (8) y `ApiRepositorioIntegracionTest` (3, requiere la API encendida).
