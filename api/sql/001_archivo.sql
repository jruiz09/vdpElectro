-- Archivo histórico de créditos y ventas.
--
-- Se ejecuta contra la base viva (mysql vdpelectrodomesticos_prod < 001_archivo.sql)
-- y se puede correr las veces que haga falta: deploy/run.sh la aplica en cada deploy.
--
-- * vdpelectrodomesticos_archivo guarda los créditos y ventas FINALIZADOS
--   sin movimiento en los últimos 12 meses, con sus cuotas y detalles.
-- * Las vistas hist_* unen la base viva y el archivo. Las usan Resumen Cliente,
--   Análisis Clientes y el informe de ventas finalizadas, que necesitan todo el historial.
-- * sp_archivar(meses) mueve los registros. Lo llama la API los domingos (index_prod.js).
--
-- Si se agrega una columna a prestamos, prestamodetalles, ventas, ventacuotas o
-- ventadetalles, hay que agregarla también en el archivo (ALTER TABLE
-- vdpelectrodomesticos_archivo.<tabla> ...). Mientras no coincidan, sp_archivar
-- se niega a correr y las vistas hist_* fallan.

CREATE DATABASE IF NOT EXISTS vdpelectrodomesticos_archivo
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS vdpelectrodomesticos_archivo.prestamos        LIKE prestamos;
CREATE TABLE IF NOT EXISTS vdpelectrodomesticos_archivo.prestamodetalles LIKE prestamodetalles;
CREATE TABLE IF NOT EXISTS vdpelectrodomesticos_archivo.ventas           LIKE ventas;
CREATE TABLE IF NOT EXISTS vdpelectrodomesticos_archivo.ventacuotas      LIKE ventacuotas;
CREATE TABLE IF NOT EXISTS vdpelectrodomesticos_archivo.ventadetalles    LIKE ventadetalles;

CREATE TABLE IF NOT EXISTS vdpelectrodomesticos_archivo.archivado_log (
  id          INT AUTO_INCREMENT PRIMARY KEY,
  fecha       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  meses       INT NOT NULL,
  corte       DATE NOT NULL,
  prestamos   INT NOT NULL,
  prestamo_cuotas INT NOT NULL,
  ventas      INT NOT NULL,
  venta_cuotas INT NOT NULL,
  venta_detalles INT NOT NULL
);

-- El usuario de la aplicación lee y escribe el archivo
GRANT SELECT, INSERT, DELETE ON vdpelectrodomesticos_archivo.* TO 'dev'@'%';

-- ---------------------------------------------------------------------------
-- Historial completo: base viva + archivo
-- ---------------------------------------------------------------------------
CREATE OR REPLACE VIEW hist_prestamos AS
  SELECT * FROM prestamos
  UNION ALL SELECT * FROM vdpelectrodomesticos_archivo.prestamos;

CREATE OR REPLACE VIEW hist_prestamodetalles AS
  SELECT * FROM prestamodetalles
  UNION ALL SELECT * FROM vdpelectrodomesticos_archivo.prestamodetalles;

CREATE OR REPLACE VIEW hist_ventas AS
  SELECT * FROM ventas
  UNION ALL SELECT * FROM vdpelectrodomesticos_archivo.ventas;

CREATE OR REPLACE VIEW hist_ventacuotas AS
  SELECT * FROM ventacuotas
  UNION ALL SELECT * FROM vdpelectrodomesticos_archivo.ventacuotas;

CREATE OR REPLACE VIEW hist_ventadetalles AS
  SELECT * FROM ventadetalles
  UNION ALL SELECT * FROM vdpelectrodomesticos_archivo.ventadetalles;

-- Informe de ventas: totales de TODAS las ventas finalizadas (antes leía solo ventas)
CREATE OR REPLACE VIEW vw_dash_ventas AS
  SELECT COUNT(v.IdVenta) AS CantVentas,
         SUM(v.ImporteVenta) AS Inversion,
         (SUM(v.ImporteTotal) + SUM(IFNULL(v.adelanto,0))) AS GananciaBruta,
         (((SUM(v.ImporteTotal) + SUM(IFNULL(v.adelanto,0))) - SUM(v.ImporteVenta)) + SUM(IFNULL(v.adelanto,0))) AS GananciaNeta
  FROM hist_ventas v
  WHERE v.Estado = 'Finalizado';

-- ---------------------------------------------------------------------------
-- sp_archivar(meses): mueve al archivo lo finalizado sin movimiento en `meses` meses
-- ---------------------------------------------------------------------------
DROP PROCEDURE IF EXISTS sp_archivar;
DELIMITER $$
CREATE PROCEDURE sp_archivar(IN p_meses INT)
BEGIN
  DECLARE v_corte DATE;
  DECLARE v_distintas INT;
  DECLARE v_prestamos, v_pcuotas, v_ventas, v_vcuotas, v_vdetalles INT DEFAULT 0;

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    RESIGNAL;
  END;

  IF p_meses IS NULL OR p_meses < 12 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'sp_archivar: hay que conservar al menos 12 meses';
  END IF;

  -- Las tablas del archivo tienen que tener las mismas columnas, en el mismo orden
  SELECT COUNT(*) INTO v_distintas
  FROM (
    SELECT TABLE_NAME, COLUMN_NAME, ORDINAL_POSITION, COLUMN_TYPE
    FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA IN (DATABASE(), 'vdpelectrodomesticos_archivo')
      AND TABLE_NAME IN ('prestamos','prestamodetalles','ventas','ventacuotas','ventadetalles')
    GROUP BY TABLE_NAME, COLUMN_NAME, ORDINAL_POSITION, COLUMN_TYPE
    HAVING COUNT(*) <> 2
  ) x;
  IF v_distintas > 0 THEN
    SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'sp_archivar: las columnas del archivo no coinciden con la base viva (ver api/sql/001_archivo.sql)';
  END IF;

  SET v_corte = DATE_SUB(CURDATE(), INTERVAL p_meses MONTH);

  -- Finalizado, todas las cuotas pagas y sin movimiento desde el corte
  DROP TEMPORARY TABLE IF EXISTS tmp_arch_prestamos;
  CREATE TEMPORARY TABLE tmp_arch_prestamos (IdPrestamo INT PRIMARY KEY)
  SELECT p.IdPrestamo
  FROM prestamos p
  LEFT JOIN prestamodetalles d ON d.IdPrestamo = p.IdPrestamo
  WHERE p.Estado = 'Finalizado'
  GROUP BY p.IdPrestamo
  HAVING SUM(IFNULL(d.Estado, '') <> 'Pago Completo' AND d.IdPrestamoDetalle IS NOT NULL) = 0
     AND GREATEST(IFNULL(MAX(p.FechaAlta),   '1900-01-01'),
                  IFNULL(MAX(p.FechaEdicion),'1900-01-01'),
                  IFNULL(MAX(d.FechaRegistro),'1900-01-01'),
                  IFNULL(MAX(d.FechaPago),   '1900-01-01')) < v_corte;

  DROP TEMPORARY TABLE IF EXISTS tmp_arch_ventas;
  CREATE TEMPORARY TABLE tmp_arch_ventas (IdVenta INT PRIMARY KEY)
  SELECT v.IdVenta
  FROM ventas v
  LEFT JOIN ventacuotas c ON c.IdVenta = v.IdVenta
  WHERE v.Estado = 'Finalizado'
  GROUP BY v.IdVenta
  HAVING SUM(IFNULL(c.Estado, '') <> 'Pago Completo' AND c.IdVentaCuota IS NOT NULL) = 0
     AND GREATEST(IFNULL(MAX(v.FechaAlta),   '1900-01-01'),
                  IFNULL(MAX(v.FechaEdicion),'1900-01-01'),
                  IFNULL(MAX(c.FechaRegistro),'1900-01-01'),
                  IFNULL(MAX(c.FechaPago),   '1900-01-01')) < v_corte;

  START TRANSACTION;

  INSERT INTO vdpelectrodomesticos_archivo.prestamodetalles
    SELECT d.* FROM prestamodetalles d JOIN tmp_arch_prestamos t ON t.IdPrestamo = d.IdPrestamo;
  SET v_pcuotas = ROW_COUNT();
  INSERT INTO vdpelectrodomesticos_archivo.prestamos
    SELECT p.* FROM prestamos p JOIN tmp_arch_prestamos t ON t.IdPrestamo = p.IdPrestamo;
  SET v_prestamos = ROW_COUNT();

  INSERT INTO vdpelectrodomesticos_archivo.ventacuotas
    SELECT c.* FROM ventacuotas c JOIN tmp_arch_ventas t ON t.IdVenta = c.IdVenta;
  SET v_vcuotas = ROW_COUNT();
  INSERT INTO vdpelectrodomesticos_archivo.ventadetalles
    SELECT d.* FROM ventadetalles d JOIN tmp_arch_ventas t ON t.IdVenta = d.IdVenta;
  SET v_vdetalles = ROW_COUNT();
  INSERT INTO vdpelectrodomesticos_archivo.ventas
    SELECT v.* FROM ventas v JOIN tmp_arch_ventas t ON t.IdVenta = v.IdVenta;
  SET v_ventas = ROW_COUNT();

  DELETE d FROM prestamodetalles d JOIN tmp_arch_prestamos t ON t.IdPrestamo = d.IdPrestamo;
  DELETE p FROM prestamos p        JOIN tmp_arch_prestamos t ON t.IdPrestamo = p.IdPrestamo;
  DELETE c FROM ventacuotas c      JOIN tmp_arch_ventas t    ON t.IdVenta = c.IdVenta;
  DELETE d FROM ventadetalles d    JOIN tmp_arch_ventas t    ON t.IdVenta = d.IdVenta;
  DELETE v FROM ventas v           JOIN tmp_arch_ventas t    ON t.IdVenta = v.IdVenta;

  INSERT INTO vdpelectrodomesticos_archivo.archivado_log
    (meses, corte, prestamos, prestamo_cuotas, ventas, venta_cuotas, venta_detalles)
  VALUES (p_meses, v_corte, v_prestamos, v_pcuotas, v_ventas, v_vcuotas, v_vdetalles);

  COMMIT;

  DROP TEMPORARY TABLE IF EXISTS tmp_arch_prestamos;
  DROP TEMPORARY TABLE IF EXISTS tmp_arch_ventas;

  SELECT v_corte AS corte, v_prestamos AS prestamos, v_pcuotas AS prestamo_cuotas,
         v_ventas AS ventas, v_vcuotas AS venta_cuotas, v_vdetalles AS venta_detalles;
END$$
DELIMITER ;
