# Arquitectura y modelo de datos

El cliente Express renderiza EJS y Bootstrap. `services/api.js` centraliza el tráfico JSON, timeouts y errores. La API organiza las rutas, controladores, validaciones, modelos Sequelize y middleware de autorización. `codigo_cpr` es el identificador de la cuenta en el JWT; la API comprueba el estado y rol actuales en MariaDB, no solo los del token.

```mermaid
erDiagram
  COMPRADOR ||--o{ COMPRA : realiza
  LOTE ||--o| COMPRA : vendido_en
  LOTE ||--o{ ESPECIE : contiene
  TIPO ||--o{ ESPECIE : clasifica
```

`compra.id_cmp` es a la vez clave primaria y referencia a `lote.id_lte`: un lote se vende una sola vez. Se mantienen las referencias al desactivar compradores. El cálculo del importe se realiza en centavos con BigInt y redondeo a dos decimales. Las operaciones de alta de compra utilizan una transacción y bloqueo de lote. El esquema SQL es una reconstrucción desde los modelos actuales; no una migración de una base histórica.

## Flujo de autenticación

1. El formulario EJS envía usuario y contraseña al cliente.
2. El cliente llama a `/api/auth/login`. La API verifica contraseña bcrypt, actividad y confirmación.
3. La API devuelve un JWT de 2 horas; el cliente lo guarda en cookie HttpOnly, SameSite Strict (Secure en producción).
4. Las solicitudes posteriores incluyen Bearer; el middleware verifica firma, vigencia y estado de la cuenta.
5. Las operaciones administrativas de compradores requieren rol admin. Se conserva el alcance de acceso del proyecto original para los módulos comerciales.

La confirmación por correo utiliza un token aleatorio cuyo hash se guarda en la base, con vigencia de 24 horas. Mailpit es únicamente una herramienta de demostración local.
