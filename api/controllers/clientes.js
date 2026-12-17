import clienteModel  from "../models/clienteModel.js";
import { QueryTypes } from "sequelize";
import db from "../database/db.js"; // 👈 ajustá según tu config


//** Metodos para el crud */


// Mostrar  todos los registros


export const getClientes = async ( req, res) => {

    try {
        const clientes = await clienteModel.findAll()
        
        return res.status(200).json(clientes);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

// Mostrar  un registro 
export const getCliente = async ( req, res) => {

    try {
        const cliente = await clienteModel.findAll({
            where:{
                IdCliente: req.params.IdCliente
            }
        })
        return res.status(200).json(cliente);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

// crear un registro

export const addCliente = async (req, res) => {

    try {
        await clienteModel.create(req.body)
        res.json({
            "message": "cliente creado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
   
};


//Actualizar un registro

export const updateCliente = async (req, res) => {
   try {
       await clienteModel.update( req.body,{
            where:{
                IdCliente: req.params.IdCliente
            }
        })
        res.json({
            "message": "cliente actualizado correctamente"
        })
   } catch (error) {
    res.json({message:error.message})
   }
};


//Eliminar un registro
export const deleteCliente = async (req, res) => {
    try {
        await clienteModel.destroy({
            where:{ IdCliente: req.params.IdCliente}
        })
        res.json({
            "message": "cliente eliminado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
}




export const getResumenCliente = async (req, res) => {
  try {
    const { cliente } = req.query;

    if (!cliente) {
      return res.status(400).json({ message: "Cliente requerido" });
    }

    // =============================
    // QUERY 1: RESUMEN POR PRESTAMO
    // =============================
    const resumen = await db.query(
      `
     SELECT 
    v.Cliente,
    v.IdVenta IdPrestamo,
    v.Modalidad modalidad,
    'VENTA' AS tipo_operacion,

    COUNT(*) AS total_cuotas,
    
    SUM(
        CASE 
            WHEN DATEDIFF(vc.FechaPago, vc.FechaVencimiento) > 0 
            THEN 1 ELSE 0 
        END
    ) AS cuotas_atrasadas,
    
    ROUND(
        AVG(
            CASE 
                WHEN DATEDIFF(vc.FechaPago, vc.FechaVencimiento) > 0 
                THEN DATEDIFF(vc.FechaPago, vc.FechaVencimiento)
                ELSE NULL
            END
        ),2
    ) AS promedio_dias_atraso,
    
    MAX(
        GREATEST(DATEDIFF(vc.FechaPago, vc.FechaVencimiento),0)
    ) AS peor_atraso,
    
    CASE 
        WHEN MAX(DATEDIFF(vc.FechaPago, vc.FechaVencimiento)) > v.Modalidad
            THEN 'ATRASADO'
        ELSE 'OK'
    END AS estado_credito

FROM hist_ventas v
INNER JOIN hist_ventacuotas vc
    ON v.IdVenta = vc.IdVenta
WHERE vc.Estado = 'Pago Completo'
AND v.Cliente = :cliente
GROUP BY v.Cliente, v.IdVenta, v.Modalidad
UNION ALL 
SELECT 
    p.Cliente,
    p.IdPrestamo,
    p.modalidad,
    
    'PRESTAMO' AS tipo_operacion,
    COUNT(*) AS total_cuotas,
    
    -- Cuotas que tuvieron algún atraso
    SUM(
        CASE 
            WHEN DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento) > 0 
            THEN 1 ELSE 0 
        END
    ) AS cuotas_atrasadas,
    
    -- Promedio real de días de atraso (solo cuando hay atraso)
    ROUND(
        AVG(
            CASE 
                WHEN DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento) > 0 
                THEN DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento)
                ELSE NULL
            END
        ),2
    ) AS promedio_dias_atraso,
    
    -- Peor atraso del crédito
    MAX(
        GREATEST(DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento),0)
    ) AS peor_atraso,
    
    CASE 
        WHEN MAX(DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento)) > p.modalidad
            THEN 'ATRASADO'
        ELSE 'OK'
    END AS estado_credito

FROM hist_prestamos p
INNER JOIN hist_prestamodetalles pd 
    ON p.IdPrestamo = pd.IdPrestamo
WHERE pd.Estado = 'Pago Completo'
AND p.Cliente = :cliente
GROUP BY p.Cliente, p.IdPrestamo, p.modalidad
      `,
      {
        replacements: { cliente },
        type: QueryTypes.SELECT,
      }
    );

    // =============================
    // QUERY 2: DETALLE DE CUOTAS
    // =============================
    const detalle = await db.query(
      `
      SELECT 
    v.Cliente,
    v.IdVenta IdPrestamo,
    v.Modalidad modalidad,
    'VENTA' AS tipo_operacion,

    vc.Cuota,
    vc.FechaVencimiento,
    vc.FechaRegistro,

    GREATEST(DATEDIFF(vc.FechaPago, vc.FechaVencimiento), 0) AS dias_atraso,

    CASE
        WHEN DATEDIFF(vc.FechaPago, vc.FechaVencimiento) <= 0 
            THEN 'OK'
            
        WHEN DATEDIFF(vc.FechaPago, vc.FechaVencimiento) <= v.Modalidad
            THEN 'OK'
            
        ELSE 'ATRASO'
    END AS estado_cuota

FROM hist_ventas v
LEFT JOIN hist_ventacuotas vc
    ON v.IdVenta = vc.IdVenta
    AND vc.Estado = 'Pago Completo' 
WHERE  v.Cliente = :cliente
UNION ALL


SELECT 
    p.Cliente,
    p.IdPrestamo,
    p.modalidad,
    'PRESTAMO' AS tipo_operacion,
    pd.Cuota,
    pd.FechaVencimiento,
    pd.FechaRegistro,

    -- Solo atraso real (si paga antes no cuenta negativo)
    GREATEST(DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento), 0) AS dias_atraso,

    CASE
        WHEN DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento) <= 0 
            THEN 'OK'
            
        WHEN DATEDIFF(pd.FechaRegistro, pd.FechaVencimiento) <= p.modalidad
            THEN 'OK'
            
        ELSE 'ATRASO'
    END AS estado_cuota

FROM hist_prestamos p
INNER JOIN hist_prestamodetalles pd 
    ON p.IdPrestamo = pd.IdPrestamo
WHERE pd.Estado = 'Pago Completo'
AND p.Cliente = :cliente
      `,
      {
        replacements: { cliente },
        type: QueryTypes.SELECT,
      }
    );

    // =============================
    // RESPUESTA
    // =============================
    res.status(200).json({
      cliente,
      resumen,
      detalle,
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: error.message });
  }
};

export const getClientesAnalytics = async (req, res) => {
  try {

    const analytics = await db.query(
      `
      SELECT
          c.IdCliente,
          c.Nombre,
          c.Apellido,
          c.Observaciones,

          -- ======================
          -- METRICAS
          -- ======================
          IFNULL(v.total_ventas, 0) AS total_ventas,
          IFNULL(p.total_prestamos, 0) AS total_prestamos,

          (IFNULL(v.total_ventas,0) + IFNULL(p.total_prestamos,0)) AS total_general,

          IFNULL(v.cant_ventas, 0) AS cant_ventas,
          IFNULL(p.cant_prestamos, 0) AS cant_prestamos,

          (IFNULL(v.cant_ventas,0) + IFNULL(p.cant_prestamos,0)) AS frecuencia_total,

          -- ======================
          -- ACTIVIDAD
          -- ======================
          GREATEST(
              IFNULL(v.ultima_venta, '1900-01-01'),
              IFNULL(p.ultimo_prestamo, '1900-01-01')
          ) AS ultima_actividad,

          DATEDIFF(
              CURDATE(),
              GREATEST(
                  IFNULL(v.ultima_venta, '1900-01-01'),
                  IFNULL(p.ultimo_prestamo, '1900-01-01')
              )
          ) AS dias_sin_actividad,

          -- ======================
          -- PUNTAJE (1 a 10)
          -- ======================
          ROUND(
            (
              (
                -- RECENCIA
                CASE
                    WHEN DATEDIFF(
                        CURDATE(),
                        GREATEST(
                            IFNULL(v.ultima_venta,'1900-01-01'),
                            IFNULL(p.ultimo_prestamo,'1900-01-01')
                        )
                    ) <= 30 THEN 5

                    WHEN DATEDIFF(
                        CURDATE(),
                        GREATEST(
                            IFNULL(v.ultima_venta,'1900-01-01'),
                            IFNULL(p.ultimo_prestamo,'1900-01-01')
                        )
                    ) <= 60 THEN 3

                    ELSE 1
                END

                +

                -- FRECUENCIA
                CASE
                    WHEN (IFNULL(v.cant_ventas,0) + IFNULL(p.cant_prestamos,0)) >= 10 THEN 5
                    WHEN (IFNULL(v.cant_ventas,0) + IFNULL(p.cant_prestamos,0)) >= 5 THEN 3
                    ELSE 1
                END

                +

                -- MONETARIO
                CASE
                    WHEN (IFNULL(v.total_ventas,0) + IFNULL(p.total_prestamos,0)) >= 100000 THEN 5
                    WHEN (IFNULL(v.total_ventas,0) + IFNULL(p.total_prestamos,0)) >= 50000 THEN 3
                    ELSE 1
                END

              ) * 10 / 15
            ), 0
          ) AS puntaje,

          -- ======================
          -- ESTADO
          -- ======================
          CASE

              WHEN IFNULL(p.prestamo_en_curso,0) = 1 THEN 'ACTIVO'

              WHEN DATEDIFF(
                  CURDATE(),
                  GREATEST(
                      IFNULL(v.ultima_venta,'1900-01-01'),
                      IFNULL(p.ultimo_prestamo,'1900-01-01')
                  )
              ) <= 30 THEN 'ACTIVO'

              WHEN DATEDIFF(
                  CURDATE(),
                  GREATEST(
                      IFNULL(v.ultima_venta,'1900-01-01'),
                      IFNULL(p.ultimo_prestamo,'1900-01-01')
                  )
              ) <= 60 THEN 'EN_RIESGO'

              ELSE 'DORMIDO'

          END AS estado_cliente

      FROM clientes c

      -- ======================
      -- VENTAS
      -- ======================
      LEFT JOIN (
          SELECT
              idCliente,
              SUM(ImporteTotal) AS total_ventas,
              COUNT(*) AS cant_ventas,
              MAX(FechaAlta) AS ultima_venta
          FROM hist_ventas
          GROUP BY idCliente
      ) v ON v.idCliente = c.IdCliente

      -- ======================
      -- PRESTAMOS
      -- ======================
      LEFT JOIN (
          SELECT
              idCliente,
              SUM(ImporteTotal) AS total_prestamos,
              COUNT(*) AS cant_prestamos,
              MAX(FechaAlta) AS ultimo_prestamo,
              MAX(
                  CASE
                      WHEN Estado = 'En curso' THEN 1
                      ELSE 0
                  END
              ) AS prestamo_en_curso
          FROM hist_prestamos
          GROUP BY idCliente
      ) p ON p.idCliente = c.IdCliente

      -- ======================
      -- ORDEN
      -- ======================
      ORDER BY puntaje DESC, ultima_actividad DESC
      `,
      {
        type: QueryTypes.SELECT,
      }
    );

    res.status(200).json(analytics);

  } catch (error) {
    console.log(error);
    res.status(500).json({
      message: error.message,
    });
  }
};