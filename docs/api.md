# API REST

Base: `http://localhost:2900/api`. Las solicitudes con cuerpo utilizan `Content-Type: application/json`. Las protegidas requieren `Authorization: Bearer TOKEN`. El cliente web gestiona este token en una cookie HttpOnly.

[Especificación OpenAPI 3.0](openapi.yaml). Puedes importar este YAML en Swagger Editor o Postman; no se añadió un servicio Swagger UI a la aplicación.

| Método | Ruta (relativa a /api) | Acceso | Operación |
| --- | --- | --- | --- |
| GET | / | Público | Información de la API |
| POST | /auth/login | Público | Autenticar usuario o correo |
| GET | /auth/confirmar/{token} | Público | Confirmar cuenta |
| GET | /comprador | JWT | Listar compradores |
| GET | /comprador/me | JWT | Consultar cuenta actual |
| GET | /comprador/{codigo} | JWT | Consultar comprador (admin o cuenta propia) |
| POST | /comprador | Admin | Registrar comprador |
| PUT | /comprador/{codigo} | Admin | Editar comprador |
| DELETE | /comprador/{codigo} | Admin | Desactivar comprador |
| POST | /comprador/{codigo}/reenviar | Admin | Reenviar confirmación |
| POST | /comprador/{codigo}/activar | Admin | Activar cuenta |
| GET | /lote | JWT | Listar registros |
| GET | /lote/{id} | JWT | Consultar registro |
| POST | /lote | JWT | Crear registro |
| PUT | /lote/{id} | JWT | Actualizar registro |
| DELETE | /lote/{id} | JWT | Eliminar registro |
| GET | /especie | JWT | Listar registros |
| GET | /especie/{id} | JWT | Consultar registro |
| POST | /especie | JWT | Crear registro |
| PUT | /especie/{id} | JWT | Actualizar registro |
| DELETE | /especie/{id} | JWT | Eliminar registro |
| GET | /tipo | JWT | Listar registros |
| GET | /tipo/{id} | JWT | Consultar registro |
| POST | /tipo | JWT | Crear registro |
| PUT | /tipo/{id} | JWT | Actualizar registro |
| DELETE | /tipo/{id} | JWT | Eliminar registro |
| GET | /compra | JWT | Listar registros |
| GET | /compra/{id} | JWT | Consultar registro |
| POST | /compra | JWT | Crear registro |
| PUT | /compra/{id} | JWT | Actualizar registro |
| DELETE | /compra/{id} | JWT | Eliminar registro |
| GET | /lote/disponibles | JWT | Listar lotes sin compra |
| GET | /compra/catalogos | JWT | Consultar compradores y lotes disponibles |
| GET | /reporte | JWT | Reporte diario |

## Ejemplo de inicio de sesión

`POST /api/auth/login`

```json
{"nombre":"admin","password":"<tu contraseña local>"}
```

Respuesta ilustrativa (token omitido):

```json
{"mensaje":"Inicio de sesión correcto.","token":"<JWT>","comprador":{"codigo_cpr":1,"usuario":"admin","rol":"admin","activo":true,"confirmar":true}}
```

## Ejemplo de compra

`POST /api/compra` con Bearer y un comprador confirmado previamente creado.

```json
{"id_cmp":1,"codigo_cpr":2,"precio_kilo_final":"90.00","fecha":"2026-11-29"}
```

El importe total lo calcula el servidor, no el cliente. La clave de compra identifica un lote único. Los IDs del ejemplo deben corresponder a registros reales de la demo.

## Estados HTTP

- `200` consulta, actualización o confirmación correcta; `201` creación; `204` eliminación sin contenido.
- `400` entrada inválida, `401` autenticación, `403` permisos, `404` recurso inexistente, `409` conflicto, `503` error de reenvío de correo, `500` error interno.

La respuesta de error incluye `error` y, cuando corresponde, `errores` con detalles de validación. Los decimales que devuelve Sequelize pueden representarse como cadenas JSON.
