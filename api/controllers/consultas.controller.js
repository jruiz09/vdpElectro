import prestamoDetalle from "../models/prestamoDetalle.js";
import prestamos from "../models/prestamosModel.js";
import ventaCuotas from "../models/ventaCoutasModel.js";
import ventas from "../models/ventaModel.js";
import { Op } from "sequelize";

// =============================
// Helper para calcular importes
// =============================
const calcularImportes = (cuotaOriginal = 0, montoPago = 0) => {
  const pagado = montoPago || 0;
  const saldo = Math.max(cuotaOriginal - pagado, 0);

  return {
    cuotaOriginal,
    montoPagado: pagado,
    saldo,
  };
};

export const getCuotasGenerales = async (req, res) => {
  try {
    const { tipo, estado, fechaDesde, fechaHasta } = req.query;

    const whereBase = {};

    // =============================
    // 🔹 FILTRO DE ESTADO
    // =============================
    if (estado) {
      if (estado === "Todos") {
        whereBase.Estado = {
          [Op.in]: ["Pendiente", "Atrasado", "Proximo a vencer"],
        };
      } else {
        whereBase.Estado = estado;
      }
    }

    // =============================
    // 🔹 FILTRO DE FECHAS (SIN Date → SIN BUG DE TIMEZONE)
    // =============================
    if (fechaDesde && fechaHasta) {
      whereBase.FechaVencimiento = {
        [Op.between]: [
          `${fechaDesde} 00:00:00`,
          `${fechaHasta} 23:59:59`,
        ],
      };
    } else if (fechaDesde) {
      whereBase.FechaVencimiento = {
        [Op.gte]: `${fechaDesde} 00:00:00`,
      };
    } else if (fechaHasta) {
      whereBase.FechaVencimiento = {
        [Op.lte]: `${fechaHasta} 23:59:59`,
      };
    }

    let cuotas = [];

    // =============================
    // 🔹 CRÉDITOS
    // =============================
    if (tipo === "prestamo" || !tipo) {
      const prestamosData = await prestamoDetalle.findAll({
        where: whereBase,
        include: [
          {
            model: prestamos,
            attributes: ["Cliente", "IdPrestamo"],
          },
        ],
      });

      const mapped = prestamosData.map((c) => {
        const { cuotaOriginal, montoPagado, saldo } = calcularImportes(
          c.CuotaOriginal,
          c.MontoPago
        );

        return {
          tipo: "Crédito",
          numero: c.IdPrestamo,
          idCuota: c.IdPrestamoDetalle,
          cuota: c.Cuota || 0,
          cliente: c.prestamo?.Cliente,
          estado: c.Estado,
          fechaPago: c.FechaPago,
          fechaVencimiento: c.FechaVencimiento,
          importeOriginal: cuotaOriginal,
          montoPagado,
          importe: saldo,
        };
      });

      cuotas = cuotas.concat(mapped);
    }

    // =============================
    // 🔹 VENTAS
    // =============================
    if (tipo === "venta" || !tipo) {
      const ventasData = await ventaCuotas.findAll({
        where: whereBase,
        include: [
          {
            model: ventas,
            attributes: ["Cliente", "IdVenta"],
          },
        ],
      });

      const mapped = ventasData.map((c) => {
        const { cuotaOriginal, montoPagado, saldo } = calcularImportes(
          c.CuotaOriginal,
          c.MontoPago
        );

        return {
          tipo: "Venta",
          numero: c.IdVenta,
          idCuota: c.IdVentaCuota,
          cuota: c.Cuota || 0,
          cliente: c.venta?.Cliente,
          estado: c.Estado,
          fechaPago: c.FechaPago,
          fechaVencimiento: c.FechaVencimiento,
          importeOriginal: cuotaOriginal,
          montoPagado,
          importe: saldo,
        };
      });

      cuotas = cuotas.concat(mapped);
    }

    // =============================
    // 🔹 ORDEN SEGURO (evita null)
    // =============================
    cuotas.sort((a, b) => {
      if (!a.fechaPago) return 1;
      if (!b.fechaPago) return -1;
      return new Date(a.fechaPago) - new Date(b.fechaPago);
    });

    res.json(cuotas);
  } catch (error) {
    console.error("❌ Error en getCuotasGenerales:", error);
    res.status(500).json({ message: "Error al obtener las cuotas" });
  }
};
