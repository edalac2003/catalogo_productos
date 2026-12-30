-- =============================================================================
-- Catálogo de productos
-- Motor: MySQL 8+ / MariaDB 10.5+
-- Charset: utf8mb4
-- =============================================================================

CREATE DATABASE IF NOT EXISTS catalogo_productos
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE catalogo_productos;

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

DROP TABLE IF EXISTS producto_imagen;
DROP TABLE IF EXISTS producto;
DROP TABLE IF EXISTS categoria;
DROP TABLE IF EXISTS usuario;
DROP TABLE IF EXISTS rol;

SET FOREIGN_KEY_CHECKS = 1;

-- -----------------------------------------------------------------------------
-- Roles: ADMINISTRADOR (CRUD e inhabilitar) y CONSULTA (solo visualizar)
-- -----------------------------------------------------------------------------
CREATE TABLE rol (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  codigo        VARCHAR(32)  NOT NULL,
  nombre        VARCHAR(64)  NOT NULL,
  descripcion   VARCHAR(255) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uk_rol_codigo (codigo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Usuarios del catálogo
-- Las claves de demostración se almacenan con SHA-256 (hex).
-- admin     / Admin123*
-- consulta  / Consulta123*
-- -----------------------------------------------------------------------------
CREATE TABLE usuario (
  id              INT UNSIGNED NOT NULL AUTO_INCREMENT,
  usuario         VARCHAR(64)  NOT NULL,
  clave_hash      CHAR(64)     NOT NULL,
  nombre_completo VARCHAR(128) NOT NULL,
  rol_id          INT UNSIGNED NOT NULL,
  activo          TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en       DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en  DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_usuario_login (usuario),
  KEY idx_usuario_rol (rol_id),
  CONSTRAINT fk_usuario_rol
    FOREIGN KEY (rol_id) REFERENCES rol (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Categorías del catálogo
-- -----------------------------------------------------------------------------
CREATE TABLE categoria (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  nombre        VARCHAR(80)  NOT NULL,
  descripcion   VARCHAR(255) NULL,
  orden         INT          NOT NULL DEFAULT 1,
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME    NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_categoria_nombre (nombre),
  KEY idx_categoria_activo_orden (activo, orden)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Productos: ficha técnica y observaciones
-- activo = 0 equivale a inhabilitado (baja lógica)
-- -----------------------------------------------------------------------------
CREATE TABLE producto (
  id                      INT UNSIGNED  NOT NULL AUTO_INCREMENT,
  categoria_id            INT UNSIGNED  NOT NULL,
  codigo                  VARCHAR(32)   NOT NULL,
  nombre                  VARCHAR(128)  NOT NULL,
  descripcion             VARCHAR(512)  NULL,
  precio                  DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  -- Ficha técnica
  presentacion            VARCHAR(80)   NULL,
  volumen_ml              INT           NULL,
  ingredientes            TEXT          NULL,
  alergenos               VARCHAR(255)  NULL,
  contiene_alcohol        TINYINT(1)    NOT NULL DEFAULT 0,
  graduacion_alcoholica   VARCHAR(32)   NULL,
  temperatura_servicio    VARCHAR(64)   NULL,
  tiempo_preparacion_min  INT           NULL,
  porciones               INT           NULL DEFAULT 1,
  notas_preparacion       TEXT          NULL,
  -- Observaciones comerciales / de servicio
  observaciones           TEXT          NULL,
  activo                  TINYINT(1)    NOT NULL DEFAULT 1,
  creado_en               DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en          DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uk_producto_codigo (codigo),
  KEY idx_producto_categoria (categoria_id),
  KEY idx_producto_activo (activo),
  KEY idx_producto_nombre (nombre),
  CONSTRAINT fk_producto_categoria
    FOREIGN KEY (categoria_id) REFERENCES categoria (id)
    ON UPDATE CASCADE
    ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Imágenes del producto (una o varias)
-- -----------------------------------------------------------------------------
CREATE TABLE producto_imagen (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  producto_id   INT UNSIGNED NOT NULL,
  ruta          MEDIUMTEXT   NOT NULL,
  texto_alt     VARCHAR(160) NULL,
  es_principal  TINYINT(1)   NOT NULL DEFAULT 0,
  orden         INT          NOT NULL DEFAULT 1,
  activo        TINYINT(1)   NOT NULL DEFAULT 1,
  creado_en     DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_imagen_producto (producto_id, activo, orden),
  CONSTRAINT fk_imagen_producto
    FOREIGN KEY (producto_id) REFERENCES producto (id)
    ON UPDATE CASCADE
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- -----------------------------------------------------------------------------
-- Datos iniciales
-- -----------------------------------------------------------------------------
INSERT INTO rol (id, codigo, nombre, descripcion) VALUES
  (1, 'ADMINISTRADOR', 'Administrador', 'Crea, edita, actualiza e inhabilita productos del catálogo.'),
  (2, 'CONSULTA', 'Usuario genérico', 'Solo visualiza el catálogo de productos activos.');

INSERT INTO usuario (usuario, clave_hash, nombre_completo, rol_id, activo) VALUES
  ('admin',    SHA2('Admin123*', 256),    'Administrador del catálogo', 1, 1),
  ('consulta', SHA2('Consulta123*', 256), 'Usuario de consulta',        2, 1);

INSERT INTO categoria (id, nombre, descripcion, orden, activo) VALUES
  (1, 'Granizados de máquina', 'Granizados clásicos sin licor, servidos bien fríos.', 1, 1),
  (2, 'Granizados preparados', 'Granizados con licor y mezclas de autor.', 2, 1),
  (3, 'Malteadas',             'Malteadas cremosas con helado y toppings.', 3, 1),
  (4, 'Cócteles',              'Cócteles preparados al momento.', 4, 1),
  (5, 'Sodas italianas',       'Sodas frutales con gas y hielo.', 5, 1),
  (6, 'Cervezas micheladas',   'Cervezas preparadas con limón, sal y salsas.', 6, 1);

INSERT INTO producto (
  id, categoria_id, codigo, nombre, descripcion, precio,
  presentacion, volumen_ml, ingredientes, alergenos, contiene_alcohol,
  graduacion_alcoholica, temperatura_servicio, tiempo_preparacion_min, porciones,
  notas_preparacion, observaciones, activo
) VALUES
(1, 1, 'GM-001', 'Granizado Bon Bon Bum',
 'Granizado dulce de máquina con sabor a chicle y acabado escarchado.',
 8000.00, 'Vaso 16 oz', 450,
 'Base de granizado Bon Bon Bum, hielo, sirope de chicle, azúcar para escarchar.',
 'Puede contener trazas de lácteos.', 0, NULL, 'Muy frío (-2 °C a 0 °C)', 3, 1,
 'Servir de inmediato. No recongelar.',
 'Producto infantil y familiar. Disponible sin topping bajo solicitud.', 1),

(2, 1, 'GM-002', 'Granizado Mango Biche',
 'Granizado ácido y fresco de mango biche con toque de sal.',
 8500.00, 'Vaso 16 oz', 450,
 'Base de granizado mango biche, hielo, sal limón, sirope de mango biche.',
 'Ninguno declarado.', 0, NULL, 'Muy frío (-2 °C a 0 °C)', 3, 1,
 'Escarchar el borde con sal limón antes de servir.',
 'Sabor intenso. Recomendado para quienes prefieren notas ácidas.', 1),

(3, 1, 'GM-003', 'Granizado Maracumango',
 'Mezcla tropical de maracuyá y mango en textura de granizado.',
 8500.00, 'Vaso 16 oz', 450,
 'Base de granizado maracumango, hielo, sirope de maracuyá, pulpa de mango.',
 'Ninguno declarado.', 0, NULL, 'Muy frío (-2 °C a 0 °C)', 3, 1,
 'Mezclar suavemente para no perder la textura.',
 'Alta rotación en horas de la tarde.', 1),

(4, 2, 'GP-001', 'Granizado Chicle Vodka',
 'Granizado de chicle con vodka, dulce y aromático.',
 16000.00, 'Copa 12 oz', 350,
 'Base de granizado, vodka, sirope de chicle, hielo, perlas explosivas de chicle.',
 'Alcohol. Puede contener trazas de lácteos.', 1, '8% vol. aprox.', 'Muy frío', 5, 1,
 'Medir el licor con jigger. No servir a menores de edad.',
 'Venta exclusiva para mayores de 18 años.', 1),

(5, 2, 'GP-002', 'Granizado Magic Garden',
 'Granizado de vodka, mango y maracuyá con perfil herbal.',
 17000.00, 'Copa 12 oz', 350,
 'Vodka, mango, maracuyá, hielo, sirope, hojas de menta.',
 'Alcohol.', 1, '9% vol. aprox.', 'Muy frío', 5, 1,
 'Decorar con menta fresca al momento de servir.',
 'Uno de los granizados con licor más pedidos.', 1),

(6, 2, 'GP-003', 'Granizado Mojito',
 'Granizado de ron, limón y menta, versión frozen del mojito.',
 17000.00, 'Copa 12 oz', 350,
 'Ron, limón, menta, azúcar, hielo, soda.',
 'Alcohol.', 1, '9% vol. aprox.', 'Muy frío', 6, 1,
 'Macerar la menta sin triturarla en exceso.',
 'Puede prepararse sin alcohol como granizado de limón-menta.', 1),

(7, 2, 'GP-004', 'Granizado Cremoso Baileys',
 'Granizado cremoso con Baileys, textura suave y sabor a café-cacao.',
 18000.00, 'Copa 12 oz', 350,
 'Baileys, base cremosa, hielo, cacao.',
 'Alcohol, lácteos.', 1, '7% vol. aprox.', 'Muy frío', 5, 1,
 'Mantener la base refrigerada. Agitar antes de servir.',
 'Contiene lácteos. No apto para intolerantes a la lactosa.', 1),

(8, 2, 'GP-005', 'Granizado Cremoso Piña Colada',
 'Granizado cremoso de piña y coco con ron.',
 18000.00, 'Copa 12 oz', 350,
 'Ron, crema de coco, piña, hielo, cereza.',
 'Alcohol, coco. Puede contener lácteos.', 1, '8% vol. aprox.', 'Muy frío', 5, 1,
 'Decorar con cereza y rodaja de piña.',
 'Textura más densa que un granizado tradicional.', 1),

(9, 3, 'MA-001', 'Malteada de Fresa',
 'Malteada clásica de fresa con helado y crema.',
 12000.00, 'Vaso 16 oz', 450,
 'Helado de fresa, leche, fresa, crema chantilly.',
 'Lácteos.', 0, NULL, 'Frío (2 °C a 6 °C)', 4, 1,
 'Licuar hasta obtener textura homogénea.',
 'Se puede endulzar menos bajo solicitud.', 1),

(10, 3, 'MA-002', 'Malteada de Chocolate',
 'Malteada espesa de chocolate con topping de cacao.',
 12000.00, 'Vaso 16 oz', 450,
 'Helado de chocolate, leche, cacao, crema chantilly.',
 'Lácteos.', 0, NULL, 'Frío (2 °C a 6 °C)', 4, 1,
 'Usar cacao sin azúcar si el cliente lo pide.',
 'Acompañar con pitillo grueso.', 1),

(11, 3, 'MA-003', 'Malteada de Café',
 'Malteada de café con notas tostadas y crema.',
 12500.00, 'Vaso 16 oz', 450,
 'Helado de café, leche, espresso frío, crema chantilly.',
 'Lácteos, cafeína.', 0, NULL, 'Frío (2 °C a 6 °C)', 5, 1,
 'Preparar el espresso y dejarlo entibiar antes de licuar.',
 'Contiene cafeína. No recomendada para niños.', 1),

(12, 3, 'MA-004', 'Malteada Oreo',
 'Malteada de vainilla con galleta Oreo triturada.',
 13500.00, 'Vaso 16 oz', 450,
 'Helado de vainilla, leche, galleta Oreo, crema chantilly.',
 'Lácteos, gluten, soya.', 0, NULL, 'Frío (2 °C a 6 °C)', 5, 1,
 'Triturar la galleta al momento para conservar crocancia.',
 'El topping de galleta se sirve aparte si se solicita para llevar.', 1),

(13, 4, 'CO-001', 'Cóctel Mojito',
 'Cóctel clásico de ron, limón, menta y soda.',
 18000.00, 'Vaso highball', 300,
 'Ron blanco, limón, menta, azúcar, soda, hielo.',
 'Alcohol.', 1, '10% vol. aprox.', 'Frío con hielo', 4, 1,
 'Macerar menta y limón. Completar con soda.',
 'Venta exclusiva para mayores de 18 años.', 1),

(14, 4, 'CO-002', 'Cóctel Piña Colada',
 'Cóctel cremoso de ron, piña y coco.',
 19000.00, 'Copa hurricane', 280,
 'Ron, crema de coco, jugo de piña, hielo, cereza.',
 'Alcohol, coco.', 1, '11% vol. aprox.', 'Frío', 5, 1,
 'Licuar o batir hasta integrar la crema de coco.',
 'Puede servirse frozen o en las rocas.', 1),

(15, 4, 'CO-003', 'Cóctel Margarita',
 'Cóctel de tequila, limón y triple sec con borde de sal.',
 19000.00, 'Copa margarita', 220,
 'Tequila, triple sec, limón, sal, hielo.',
 'Alcohol.', 1, '14% vol. aprox.', 'Frío', 4, 1,
 'Escarchar la copa con sal limón.',
 'Disponible frozen o en las rocas.', 1),

(16, 4, 'CO-004', 'Daiquiri de Fresa',
 'Daiquiri frozen de ron y fresa.',
 18500.00, 'Copa cóctel', 220,
 'Ron, fresa, limón, azúcar, hielo.',
 'Alcohol.', 1, '12% vol. aprox.', 'Muy frío', 5, 1,
 'Licuar con hielo hasta textura frozen.',
 'Decorar con fresa fresca.', 1),

(17, 5, 'SO-001', 'Soda Italiana de Maracuyá',
 'Soda frutal de maracuyá con gas y hielo.',
 9000.00, 'Vaso 16 oz', 400,
 'Sirope de maracuyá, soda, hielo, limón.',
 'Ninguno declarado.', 0, NULL, 'Frío con hielo', 3, 1,
 'Servir la soda al final para conservar el gas.',
 'Opción sin azúcar disponible con endulzante.', 1),

(18, 5, 'SO-002', 'Soda Italiana de Frutos Rojos',
 'Soda de frutos rojos, fresca y ligeramente ácida.',
 9000.00, 'Vaso 16 oz', 400,
 'Sirope de frutos rojos, soda, hielo, frutos rojos.',
 'Ninguno declarado.', 0, NULL, 'Frío con hielo', 3, 1,
 'Decorar con frutos rojos al servir.',
 'Puede prepararse con agua tónica bajo solicitud.', 1),

(19, 6, 'MI-001', 'Michelada Clásica',
 'Cerveza preparada con limón, sal y salsas de la casa.',
 11000.00, 'Vaso michelado 16 oz', 400,
 'Cerveza, limón, sal, salsa inglesa, picante suave, hielo.',
 'Alcohol, gluten. Puede contener soya.', 1, '4% vol. aprox.', 'Muy frío', 4, 1,
 'Escarchar el vaso y completar con cerveza fría.',
 'Nivel de picante ajustable. Solo mayores de 18 años.', 1),

(20, 6, 'MI-002', 'Michelada Chamoy',
 'Michelada agridulce con chamoy, limón y chile.',
 12000.00, 'Vaso michelado 16 oz', 400,
 'Cerveza, chamoy, limón, chile en polvo, sal, hielo.',
 'Alcohol, gluten. Puede contener soya.', 1, '4% vol. aprox.', 'Muy frío', 4, 1,
 'Bañar el interior del vaso con chamoy antes de servir.',
 'Sabor intenso. Solo mayores de 18 años.', 1);

INSERT INTO producto_imagen (producto_id, ruta, texto_alt, es_principal, orden, activo) VALUES
(1,  'assets/img/granizado-bon-bon-bum-1.svg', 'Granizado Bon Bon Bum, vista principal', 1, 1, 1),
(1,  'assets/img/granizado-bon-bon-bum-2.svg', 'Granizado Bon Bon Bum, detalle', 0, 2, 1),
(2,  'assets/img/granizado-mango-biche-1.svg', 'Granizado Mango Biche, vista principal', 1, 1, 1),
(2,  'assets/img/granizado-mango-biche-2.svg', 'Granizado Mango Biche, detalle', 0, 2, 1),
(3,  'assets/img/granizado-maracumango-1.svg', 'Granizado Maracumango, vista principal', 1, 1, 1),
(3,  'assets/img/granizado-maracumango-2.svg', 'Granizado Maracumango, detalle', 0, 2, 1),
(4,  'assets/img/granizado-chicle-vodka-1.svg', 'Granizado Chicle Vodka, vista principal', 1, 1, 1),
(4,  'assets/img/granizado-chicle-vodka-2.svg', 'Granizado Chicle Vodka, detalle', 0, 2, 1),
(5,  'assets/img/granizado-magic-garden-1.svg', 'Granizado Magic Garden, vista principal', 1, 1, 1),
(5,  'assets/img/granizado-magic-garden-2.svg', 'Granizado Magic Garden, detalle', 0, 2, 1),
(6,  'assets/img/granizado-mojito-1.svg', 'Granizado Mojito, vista principal', 1, 1, 1),
(6,  'assets/img/granizado-mojito-2.svg', 'Granizado Mojito, detalle', 0, 2, 1),
(7,  'assets/img/granizado-baileys-1.svg', 'Granizado Cremoso Baileys, vista principal', 1, 1, 1),
(7,  'assets/img/granizado-baileys-2.svg', 'Granizado Cremoso Baileys, detalle', 0, 2, 1),
(8,  'assets/img/granizado-pina-colada-1.svg', 'Granizado Piña Colada, vista principal', 1, 1, 1),
(8,  'assets/img/granizado-pina-colada-2.svg', 'Granizado Piña Colada, detalle', 0, 2, 1),
(9,  'assets/img/malteada-fresa-1.svg', 'Malteada de Fresa, vista principal', 1, 1, 1),
(9,  'assets/img/malteada-fresa-2.svg', 'Malteada de Fresa, detalle', 0, 2, 1),
(10, 'assets/img/malteada-chocolate-1.svg', 'Malteada de Chocolate, vista principal', 1, 1, 1),
(10, 'assets/img/malteada-chocolate-2.svg', 'Malteada de Chocolate, detalle', 0, 2, 1),
(11, 'assets/img/malteada-cafe-1.svg', 'Malteada de Café, vista principal', 1, 1, 1),
(11, 'assets/img/malteada-cafe-2.svg', 'Malteada de Café, detalle', 0, 2, 1),
(12, 'assets/img/malteada-oreo-1.svg', 'Malteada Oreo, vista principal', 1, 1, 1),
(12, 'assets/img/malteada-oreo-2.svg', 'Malteada Oreo, detalle', 0, 2, 1),
(13, 'assets/img/coctel-mojito-1.svg', 'Cóctel Mojito, vista principal', 1, 1, 1),
(13, 'assets/img/coctel-mojito-2.svg', 'Cóctel Mojito, detalle', 0, 2, 1),
(14, 'assets/img/coctel-pina-colada-1.svg', 'Cóctel Piña Colada, vista principal', 1, 1, 1),
(14, 'assets/img/coctel-pina-colada-2.svg', 'Cóctel Piña Colada, detalle', 0, 2, 1),
(15, 'assets/img/coctel-margarita-1.svg', 'Cóctel Margarita, vista principal', 1, 1, 1),
(15, 'assets/img/coctel-margarita-2.svg', 'Cóctel Margarita, detalle', 0, 2, 1),
(16, 'assets/img/coctel-daiquiri-fresa-1.svg', 'Daiquiri de Fresa, vista principal', 1, 1, 1),
(16, 'assets/img/coctel-daiquiri-fresa-2.svg', 'Daiquiri de Fresa, detalle', 0, 2, 1),
(17, 'assets/img/soda-maracuya-1.svg', 'Soda Italiana de Maracuyá, vista principal', 1, 1, 1),
(17, 'assets/img/soda-maracuya-2.svg', 'Soda Italiana de Maracuyá, detalle', 0, 2, 1),
(18, 'assets/img/soda-frutos-rojos-1.svg', 'Soda Italiana de Frutos Rojos, vista principal', 1, 1, 1),
(18, 'assets/img/soda-frutos-rojos-2.svg', 'Soda Italiana de Frutos Rojos, detalle', 0, 2, 1),
(19, 'assets/img/michelada-clasica-1.svg', 'Michelada Clásica, vista principal', 1, 1, 1),
(19, 'assets/img/michelada-clasica-2.svg', 'Michelada Clásica, detalle', 0, 2, 1),
(20, 'assets/img/michelada-chamoy-1.svg', 'Michelada Chamoy, vista principal', 1, 1, 1),
(20, 'assets/img/michelada-chamoy-2.svg', 'Michelada Chamoy, detalle', 0, 2, 1);

-- Consultas de apoyo
-- Catálogo visible para el usuario genérico:
-- SELECT c.nombre AS categoria, p.codigo, p.nombre, p.precio
-- FROM producto p
-- INNER JOIN categoria c ON c.id = p.categoria_id
-- WHERE p.activo = 1 AND c.activo = 1
-- ORDER BY c.orden, p.nombre;
