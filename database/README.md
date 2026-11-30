# Base de datos

`schema.sql` reconstruye un esquema de instalación nueva desde los modelos y asociaciones Sequelize. `seed.sql` contiene únicamente catálogos y lotes ficticios. El administrador se crea al iniciar la API, mediante variables de entorno; no hay cuentas precargadas.

No aplicar estos archivos a una base con información real. No se recibió el DDL histórico original; una migración de una instalación existente exige respaldo y comparación de tablas, restricciones y datos. Las futuras migraciones versionadas se añadirán cuando cambie el esquema. No se usa `sync({force:true})` ni `sync({alter:true})`.
