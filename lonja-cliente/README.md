# Lonja Cliente

Aplicación Express/EJS con la interfaz Bootstrap original. Consume `lonja-api` con JSON y JWT Bearer; no accede directamente a MariaDB.

Consulta la [guía principal](../README.md) para instalación, configuración y pruebas. El puerto web predeterminado es 3000 y el de la API es 2900. Copia `.env.example` a `.env` en este directorio y ejecuta `npm ci` y `npm start` después de iniciar la API.

`npm test` ejecuta las pruebas con API simulada; `npm run check` verifica la sintaxis JavaScript. No necesita credenciales de MariaDB, SMTP ni secretos JWT.
