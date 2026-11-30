# Verificación

## Ejecutado durante la preparación del portafolio

- Node.js 22.16.0: comprobación de sintaxis JavaScript de ambas aplicaciones.
- API: 16/16 pruebas superadas (incluye una nueva prueba de regresión de catálogos de compra).
- Cliente: 12/12 pruebas superadas.
- Se utilizaron las dependencias incluidas en el ZIP original, exclusivamente en el entorno temporal de pruebas. No se distribuyen. `npm ci` con descarga limpia y el workflow en GitHub deben comprobarse en el entorno del usuario.
- No se dispuso de servidor MariaDB ni Docker en este entorno. No se ejecutó la instalación Compose, el DDL contra una base real ni la entrega SMTP real. La especificación OpenAPI se construyó a partir de las rutas/controladores.

- Se renderizó la plantilla EJS de acceso en Chromium con recursos locales incrustados y se capturó `screenshots/login.png`. La navegación HTTP local del navegador fue bloqueada por el entorno; no se realizó una prueba interactiva del sistema completo.

## Aceptación en Fedora

1. Inicia la demo con Compose según el README. Comprueba `docker compose ps` y el estado de la API.
2. Inicia sesión con el administrador generado. Comprueba que aparecen los seis módulos.
3. Registra un comprador ficticio. Abre Mailpit y confirma el enlace.
4. Crea un tipo, lote y especie, o usa los datos ficticios de la demo.
5. Registra una compra; comprueba que el catálogo muestra lotes disponibles, el precio total corresponde a kilos × precio, y el lote no admite una segunda compra.
6. Edita una compra y consulta el reporte de la fecha. Verifica los totales.
7. Desactiva el comprador y verifica que no puede iniciar sesión y que su historial se mantiene.
8. Comprueba que un usuario no administrador no puede administrar cuentas; prueba la expiración y el cierre de sesión.
9. Ejecuta las suites con `npm ci` y `npm test`. Captura la pantalla con datos ficticios; no incluyas secretos, datos personales ni tokens.

No es una auditoría integral de seguridad ni una certificación de aptitud para producción.
