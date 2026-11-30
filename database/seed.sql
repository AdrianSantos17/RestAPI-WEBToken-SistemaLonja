-- Datos ficticios para una base nueva. No contiene cuentas ni contraseñas.
-- Ejecutar una vez, después de schema.sql, antes de iniciar la API.
START TRANSACTION;
INSERT INTO tipo (id_tpo,nombre) VALUES (1,'Pescado'),(2,'Marisco');
INSERT INTO lote (id_lte,kilos,numero_cajas,precio_kilo_salida,fecha) VALUES
  (1,25.50,3,85.00,CURRENT_DATE), (2,12.00,2,140.00,CURRENT_DATE);
INSERT INTO especie (nombre,id_lte,id_tpo) VALUES ('Huachinango',1,1),('Camaron',2,2);
COMMIT;
