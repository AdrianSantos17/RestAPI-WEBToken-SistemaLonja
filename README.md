# Rest API + WEB Token (Sistema Lonja)

[![CI](https://github.com/AdrianSantos17/sistema-lonja/actions/workflows/ci.yml/badge.svg)](https://github.com/AdrianSantos17/sistema-lonja/actions/workflows/ci.yml)

**Sistema web de administración de una lonja de pescado — proyecto académico de Programación Web, Ingeniería en Computación, UNAM FES Aragón.**

Full-stack fish market management system built with Node.js, Express, EJS, Bootstrap, MariaDB and Sequelize. It separates the server-rendered web client from a JSON REST API protected by JWT.

## Funcionalidades

- Inicio de sesión y autorización por roles; administración de cuentas de compradores y confirmación por correo.
- CRUD de lotes, tipos, especies y compras; baja lógica de compradores.
- Registro de pesos, cajas y precios; cálculo monetario con enteros (centavos).
- Reporte diario de operaciones, kilos, ventas y compradores.
- Validaciones de entrada, relaciones de base de datos y manejo de errores HTTP.
- Interfaz Bootstrap con vistas EJS y cliente HTTP centralizado.

## Arquitectura

```mermaid
flowchart LR
  U[Navegador] -->|HTML y formularios| C[Express / EJS / Bootstrap]
  C -->|HTTP JSON y JWT Bearer| A[Express REST API]
  A -->|Sequelize| D[(MariaDB)]
  A -->|SMTP| M[Servidor de correo]
```

El navegador conserva el JWT en una cookie HttpOnly; el cliente web llama a la API, que verifica la cuenta activa y los permisos. El cliente no necesita credenciales SQL ni la clave de firma JWT. [Arquitectura y modelo de datos](docs/architecture.md) · [Referencia API](docs/api.md) · [OpenAPI](docs/openapi.yaml).

## Vista previa

![Pantalla de acceso](docs/screenshots/login.png)

Render de la plantilla EJS de acceso con los recursos originales. Es una vista estática del diseño, no una prueba de autenticación ni de conexión a MariaDB.

## Tecnologías

| Capa | Tecnologías |
| --- | --- |
| Interfaz | HTML, CSS, Bootstrap 5, EJS |
| Servidor | Node.js 22, Express 5 |
| Datos | MariaDB, Sequelize ORM |
| Seguridad | JWT (HS256), bcryptjs, cookies HttpOnly y SameSite |
| Integración | HTTP, JSON, REST, Nodemailer |
| Calidad | Node Test Runner, GitHub Actions |
| Entorno de demostración | Docker Compose, Mailpit |

## Inicio rápido con Docker Compose (demo local)

Requisitos: Docker Engine y Compose v2, Bash y OpenSSL. Desde la raíz:

```bash
bash scripts/setup-demo.sh
docker compose up --build
```

El script genera secretos locales aleatorios en `.env`, sin sobrescribirlo si ya existe. Consulta `ADMIN_USER` y `ADMIN_PASSWORD` **en tu archivo local** para iniciar sesión. No compartas ese archivo ni la salida de `docker compose config`.

| Servicio | URL |
| --- | --- |
| Cliente web | http://localhost:3000 |
| API | http://localhost:2900/api |
| Bandeja SMTP de demostración | http://localhost:8025 |

MariaDB crea el esquema y los datos ficticios la primera vez que se inicializa el volumen. Mailpit captura el correo localmente; no envía mensajes a Internet. Para probar compradores, registra uno con correo ficticio (p. ej. `comprador@example.invalid`), abre el mensaje en Mailpit y pulsa su enlace de confirmación. Después registra una compra para ese comprador. El administrador se crea automáticamente en el primer arranque de la API.

Para detener: `docker compose down`. Los datos persisten. **Solo para reiniciar una demo desechable**, `docker compose down -v` borra la base del volumen. No uses ese comando para conservar datos.

El entorno Compose es una propuesta de ejecución local (HTTP, cookies de desarrollo y puertos enlazados a loopback), no una configuración de producción.

## Instalación manual (Fedora / Linux)

Requiere Node.js 22, npm, MariaDB y un usuario SQL con acceso al esquema. Utiliza una base nueva de pruebas, no tu base histórica.

1. Instala y habilita MariaDB, si aún no lo tienes: `sudo dnf install mariadb-server` y `sudo systemctl enable --now mariadb`.
2. En `sudo mariadb`, crea la base y el usuario; reemplaza el ejemplo de contraseña por una segura y exclusiva:

   ```sql
   CREATE DATABASE lonja CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'lonja'@'127.0.0.1' IDENTIFIED BY 'REEMPLAZAR_POR_CLAVE_LOCAL';
   GRANT SELECT, INSERT, UPDATE, DELETE ON lonja.* TO 'lonja'@'127.0.0.1';
   ```

3. Desde la raíz, importa el esquema y, opcionalmente, los datos ficticios una sola vez:

   ```bash
   sudo mariadb lonja < database/schema.sql
   sudo mariadb lonja < database/seed.sql
   ```

4. Terminal 1 (API):

   ```bash
   cd lonja-api
   npm ci
   cp .env.example .env
   ```

   Edita `.env`: configura `BD_CLAVE`, `ADMIN_PASSWORD` (mínimo 8 caracteres; se recomienda una clave larga) y `JWT_SECRET` (genera una con `openssl rand -hex 32`). Configura SMTP si deseas registrar y confirmar compradores. Si no hay SMTP, los compradores quedan pendientes. No copies claves de otro proyecto. Arranca con `npm start`.

5. Terminal 2 (cliente), desde la raíz:

   ```bash
   cd lonja-cliente
   npm ci
   cp .env.example .env
   npm start
   ```

6. Abre http://localhost:3000 e inicia sesión con el administrador configurado en la API. Si cambias los puertos, actualiza también `API_URL` y `CLIENTE_CONFIRMACION_URL`.

Para un SMTP real configura `CORREO_HOST`, `CORREO_PORT`, `CORREO_USER`, `CORREO_PASS` y `CORREO_FROM`. Solo usa `CORREO_AUTH=false` con un capturador de correo local de confianza.

## Pruebas

```bash
(cd lonja-api && npm ci && npm run check && npm test)
(cd lonja-cliente && npm ci && npm run check && npm test)
```

La suite de API incluye validación, JWT, privacidad de logs, contratos HTTP y regresión de catálogos. La suite del cliente utiliza una API simulada. Las pruebas automáticas no sustituyen una prueba completa con MariaDB y SMTP reales. Consulta [verificación y aceptación](docs/verification.md).

## Estructura

```text
sistema-lonja/
├── lonja-api/       # Rutas, controladores, modelos, configuración y pruebas
├── lonja-cliente/   # Vistas EJS, recursos estáticos, servicios y pruebas
├── database/       # Esquema de instalación nueva y datos ficticios
├── docs/           # Arquitectura, API, verificación y capturas
├── scripts/        # Configuración de demo local
├── .github/        # Flujo CI
└── compose.yaml
```

## Seguridad y alcance

Proyecto de aprendizaje, no aplicación auditada para producción. Los secretos se configuran localmente y están excluidos de Git. El logging de cuerpos está desactivado por defecto. En una instalación pública serían necesarias HTTPS, políticas de permisos y privacidad ajustadas al negocio, protección contra abuso de login y CSRF más completa, revisión de dependencias y pruebas de seguridad. Los roles conservan el alcance del diseño académico original: compradores confirmados pueden operar los módulos comerciales; no se debe cargar información personal real en la demo.

## Autoría y recursos

Proyecto académico de Adrián Misael Santos Cardona. Se conserva el diseño visual original y las dependencias de terceros. Consulta [avisos de recursos y licencia](NOTICE.md). La licencia del código propio queda por confirmar antes de conceder permisos de reutilización.
