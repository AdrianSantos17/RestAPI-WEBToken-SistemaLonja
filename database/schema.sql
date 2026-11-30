-- Esquema nuevo reconstruido a partir de los cinco modelos Sequelize del proyecto.
-- Ejecutar sobre una base vacía; no es una migración de bases históricas.
CREATE TABLE IF NOT EXISTS comprador (
  codigo_cpr SMALLINT NOT NULL PRIMARY KEY,
  nombre VARCHAR(15) NOT NULL,
  apellido_paterno VARCHAR(15) NOT NULL,
  apellido_materno VARCHAR(15) NOT NULL,
  direccion VARCHAR(200) NOT NULL,
  correo VARCHAR(120) UNIQUE,
  usuario VARCHAR(50) UNIQUE,
  password VARCHAR(255),
  rol VARCHAR(20) NOT NULL DEFAULT 'comprador',
  confirmar BOOLEAN NOT NULL DEFAULT FALSE,
  activo BOOLEAN NOT NULL DEFAULT FALSE,
  token VARCHAR(128),
  token_expira DATETIME,
  CONSTRAINT chk_comprador_codigo CHECK (codigo_cpr > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS tipo (
  id_tpo SMALLINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(30) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS lote (
  id_lte INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  kilos DECIMAL(10,2) NOT NULL,
  numero_cajas SMALLINT NOT NULL,
  precio_kilo_salida DECIMAL(10,2) NOT NULL,
  fecha DATETIME NOT NULL,
  CONSTRAINT chk_lote_positivo CHECK (kilos > 0 AND numero_cajas > 0 AND precio_kilo_salida > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS especie (
  id_epe INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(25) NOT NULL,
  id_lte INT NOT NULL,
  id_tpo SMALLINT NOT NULL,
  imagen VARCHAR(100),
  CONSTRAINT fk_especie_lote FOREIGN KEY (id_lte) REFERENCES lote(id_lte) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_especie_tipo FOREIGN KEY (id_tpo) REFERENCES tipo(id_tpo) ON UPDATE CASCADE ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
CREATE TABLE IF NOT EXISTS compra (
  id_cmp INT NOT NULL PRIMARY KEY,
  codigo_cpr SMALLINT NOT NULL,
  precio_kilo_final DECIMAL(10,2) NOT NULL,
  precio_total DECIMAL(12,2) NOT NULL,
  fecha DATETIME NOT NULL,
  INDEX idx_compra_fecha (fecha),
  CONSTRAINT fk_compra_lote FOREIGN KEY (id_cmp) REFERENCES lote(id_lte) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_compra_comprador FOREIGN KEY (codigo_cpr) REFERENCES comprador(codigo_cpr) ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_compra_positivo CHECK (precio_kilo_final > 0 AND precio_total >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
