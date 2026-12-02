![Pasantix – Conectando aprendices con oportunidades reales](docs/banner-pasantix.png)

# Pasantix

**Conectando aprendices con oportunidades reales.**

## Problema

Hay aprendices que ya tuvieron **contrato de aprendizaje** en un programa (por ejemplo, Panadería) y luego se cambiaron a otro programa no relacionado (por ejemplo, Análisis y Desarrollo de Software). Un segundo contrato de aprendizaje solo es posible cuando los programas están relacionados (por ejemplo, Técnico en Panadería y luego Tecnólogo en Procesamiento de Alimentos). Al haber agotado el contrato, a estos aprendices se les dificulta encontrar dónde hacer su **etapa productiva**, porque la mayoría de las empresas buscan aprendices bajo la modalidad de contrato de aprendizaje.

## Solución

Pasantix es una solución tecnológica diseñada para cerrar la brecha entre estudiantes que han agotado su contrato de aprendizaje y empresas que requieren talento técnico bajo la modalidad de pasantía. El modelo de negocio se basa en la eficiencia operativa mediante el uso de software de código abierto y hardware optimizado.

| | |
|---|---|
| **Aprendiz** | Iván Antonio Ovalle Barajas |
| **Instructor** | Francisco Arnaldo Vargas Bermudez |
| **Programa** | Análisis y Desarrollo de Software (ADSO) · Ficha 3336169 · SENA Regional Distrito Capital |
| **Guías** | GA7 y GA8 – Competencia 220501096 · Desarrollar la solución de software de acuerdo con el diseño y metodologías de desarrollo |
| **Versión** | 2.0.0 (GA8: módulos integrados + app Android) |

## Estructura del repositorio

| Carpeta | Tecnología | Qué contiene | Evidencias |
|---|---|---|---|
| `database/` | MySQL / MariaDB | Script `pasantix.sql` con tablas y datos de prueba | Todas |
| `modulo-java/` | Java 17, JDBC, Servlets, JSP, Maven | Módulo de gestión de empresas (consola + web) | AA2-EV01, AA2-EV02 |
| `backend/` | Node.js, Express, MySQL, JWT | API REST del proyecto (patrón MVC) | AA3-EV01, AA5-EV04 |
| `frontend/` | React 18, Vite, React Router | Interfaz web: bienvenida, inicio de sesión, registro, panel del aprendiz y panel de la empresa | AA4-EV03 |
| `servicio-login-caso/` | Node.js, Express, MySQL, bcrypt | Servicio web de registro e inicio de sesión | AA5-EV01, AA5-EV02 |
| `movil/` | Java 8, Android SDK 21-34 | App Android del aprendiz (consume la misma API) | GA8 AA2-EV02 |
| `backend/pruebas/` | node:test + Supertest | 51 pruebas: unitarias, por módulo e integración | GA8 AA1-EV01/EV02 |
| `frontend/src/pruebas/` | Vitest + Testing Library | 14 pruebas de componentes y lógica | GA8 AA1-EV01/EV02 |
| `pruebas-e2e/` | Playwright Test + axe-core | 33 pruebas de sistema: escritorio, celular (Pixel 7), accesibilidad y seguridad de la API | GA9 AA1-EV01, AA2-EV01 |
| `pruebas-rendimiento/` | Grafana k6 | Prueba de carga (50 usuarios) y de estrés (150 usuarios) | GA9 AA1-EV01, AA2-EV01 |

## Modelo de datos

`usuarios` · `empresas` · `aprendices` · `ofertas` · `postulaciones`
(Una **empresa** publica **ofertas**; un **aprendiz** se **postula** a una oferta.)

## Tecnologías de código abierto

Todo el proyecto usa software libre o de código abierto (Node.js, Express, React, Vite, MySQL/MariaDB, OpenJDK, Jetty, Git), lo que reduce costos de licencias y permite ejecutarlo en equipos de gama media, en línea con el modelo de negocio de eficiencia operativa.

## Novedades GA8 (integración de módulos)

- **Una sola URL:** con `npm run iniciar` (en la raíz) se compila React y la API lo sirve en `http://localhost:3000`.
- **Módulo de estadísticas:** `GET /api/estadisticas` (ADMIN: todo el sistema · EMPRESA: sus ofertas).
- **Panel del administrador:** `/panel-admin` integra estadísticas, empresas, aprendices y postulaciones.
- **Salud del sistema:** `GET /api/salud` (estado de la API y de la base de datos).
- **Seguridad:** Helmet (encabezados seguros), CORS por lista de orígenes y límite de intentos de login.
- **Ambientes:** desarrollo (`.env`), pruebas (`.env.test`, base `pasantix_pruebas`) y producción (Docker).
- **Pruebas automáticas:** `npm run probar` (raíz) · integración continua en `.github/workflows/pruebas.yml`.
- **App Android:** carpeta `movil/` (ver su README).

## Requisitos

- Git 2.4x
- Node.js 20 LTS o superior
- XAMPP (MySQL/MariaDB encendido en el puerto 3306)
- JDK 21 + Apache NetBeans (o Maven 3.9) — solo para `modulo-java`
- Postman

## Cómo ejecutar — sistema integrado (GA8, recomendado)

```bash
npm run instalar     # instala backend y frontend
npm run db:init      # crea la base de datos "pasantix" (XAMPP encendido)
npm run iniciar      # compila React y abre todo en http://localhost:3000
npm run probar       # ejecuta las 65 pruebas automáticas (backend + frontend)
```

## Cómo ejecutar por separado (modo desarrollo)

```bash
# 1. Base de datos y API (puerto 3000)
cd backend
npm install
npm run db:init
npm start

# 2. Frontend React (puerto 5173) — en otra terminal
cd frontend
npm install
npm run dev

# 3. Servicio web del caso (puerto 4000) — en otra terminal
cd servicio-login-caso
npm install
npm start

# 4. Módulo Java (puerto 8080)
cd modulo-java
mvn jetty:run          # Web:     http://localhost:8080/pasantix
mvn compile exec:java  # Consola: menú CRUD con JDBC
```

Usuarios de prueba (contraseña `Pasantix2026*`):

| Rol | Correo |
|---|---|
| ADMIN | admin@pasantix.co |
| EMPRESA | talento@andinasti.co |
| APRENDIZ | laura.gomez@soy.sena.edu.co |

## Pruebas de sistema y rendimiento (GA9)

```bash
# Requiere MySQL/MariaDB encendido (usuario root sin contraseña o variables DB_*)
cd frontend && npm install && npm run build && cd ..
cd backend && npm install && cd ..
cd pruebas-e2e
npm install
npx playwright install chromium
npx playwright test          # crea la base pasantix_pruebas, levanta la API en el puerto 3001 y ejecuta los casos
npx playwright show-report reporte-html
```

Los casos CP-030, CP-031 y CP-033 están marcados con `test.fail()` porque documentan los defectos abiertos
DEF-001, DEF-002 y DEF-003 (aparecen como "falla esperada"). Cuando se corrija un defecto, se quita el `test.fail()`
y el caso debe pasar.

Rendimiento (con la API encendida; por defecto usa http://localhost:3000, otro puerto con `-e URL=http://localhost:3001`):

```bash
cd pruebas-rendimiento
k6 run carga-ofertas.js
k6 run estres-estadisticas.js
```

## Documentación adicional

- [Estándares de codificación](CONVENCIONES.md)
- [Endpoints de la API del proyecto](backend/docs/ENDPOINTS.md)
- [Endpoints del servicio de login (caso)](servicio-login-caso/ENDPOINTS.md)
- Colecciones de Postman: `backend/postman/` y `servicio-login-caso/postman/`
