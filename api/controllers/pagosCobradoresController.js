import PagosCobradores from "../models/pagosCobradoresModel.js";
import {Op} from "sequelize";

// ===============================
// CREAR PAGO
// ===============================
export const crearPago = async (req, res) => {
  try {
    const nuevoPago = await PagosCobradores.create(req.body);

    res.json({
      message: "Pago registrado correctamente",
      data: nuevoPago,
    });

  } catch (error) {
    console.error("❌ Error al crear pago:", error);
    res.status(500).json({ message: "Error al crear el pago" });
  }
};


// ===================================================
// REGISTRAR UNA CONSULTA COMPLETA (muchas filas)
// ===================================================
/*
export const registrarMultiplesPagos = async (req, res) => {
  try {
    const { cuotas } = req.body;

    if (!Array.isArray(cuotas) || cuotas.length === 0) {
      return res
        .status(400)
        .json({ message: "No hay cuotas para registrar" });
    }

    // transformar los datos a formato de la tabla
    const data = cuotas.map((c) => ({
      tipo: c.tipo,
      numero: c.numero,
      cuota: c.cuota || 0,
      idCuota: c.idCuota || 0,
      cliente: c.cliente,
      estadoCuota: "Pendiente",
      fechaPago: c.fechaPago,
      importeOriginal: c.importe,
      cobrador: "APP-MOBILE", // otro valor si querés
      montoPagado: 0,
      procesado: 0,
    }));

    await PagosCobradores.bulkCreate(data);

    res.json({
      message: "Consulta registrada correctamente",
      cantidad: data.length,
    });

  } catch (error) {
    console.error("❌ ERROR registrarMultiplesPagos:", error);
    res.status(500).json({ message: "Error al registrar la consulta" });
  }
};
*/

export const registrarMultiplesPagos = async (req, res) => {
  try {
    const { cuotas } = req.body;

    if (!Array.isArray(cuotas) || cuotas.length === 0) {
      return res.status(400).json({ message: "No hay cuotas para registrar" });
    }

    const idsCuotas = cuotas.map(c => c.idCuota);

    const cuotasExistentes = await PagosCobradores.findAll({
      attributes: ["idCuota"],
      where: { idCuota: idsCuotas }
    });

    const idsExistentes = cuotasExistentes.map(c => c.idCuota);

    const data = cuotas
      .filter(c => !idsExistentes.includes(c.idCuota))
      .map(c => ({
        tipo: c.tipo,
        numero: c.numero,
        cuota: c.cuota || 0,
        idCuota: c.idCuota,
        cliente: c.cliente,
        estadoCuota: "Pendiente",
        fechaPago: c.fechaPago,
        fechaRegistro : c.fechaVencimiento,
        importeOriginal: c.importeOriginal,
        cobrador: "APP-MOBILE",
        montoPagado: c.montoPagado,
        procesado: 0,
      }));

    if (data.length > 0) {
      await PagosCobradores.bulkCreate(data);
    }

    res.json({
      message: "Proceso finalizado",
      insertados: data.length,
      ignorados: idsExistentes.length,
    });

  } catch (error) {
    console.error("❌ ERROR registrarMultiplesPagos:", error);
    res.status(500).json({ message: "Error al registrar la consulta" });
  }
};

// ===============================
// OBTENER TODOS
// ===============================
export const obtenerPagos = async (req, res) => {
  try {
    const pagos = await PagosCobradores.findAll({
      order: [["fechaPago", "ASC"]],
    });

    res.json(pagos);

  } catch (error) {
    console.error("❌ Error al obtener pagos:", error);
    res.status(500).json({ message: "Error al obtener los pagos" });
  }
};

// ===============================
// OBTENER POR ID
// ===============================
export const obtenerPagoPorId = async (req, res) => {
  try {
    const pago = await PagosCobradores.findByPk(req.params.id);

    if (!pago) {
      return res.status(404).json({ message: "Pago no encontrado" });
    }

    res.json(pago);

  } catch (error) {
    console.error("❌ Error al obtener pago:", error);
    res.status(500).json({ message: "Error al obtener el pago" });
  }
};

// ===============================
// ACTUALIZAR
// ===============================
// 
export const actualizarPago = async (req, res) => {
  try {
    const { montoPagado, observaciones, medioPago } = req.body;

    const pago = await PagosCobradores.findByPk(req.params.id);

    if (!pago) {
      return res.status(404).json({ message: "Pago no encontrado" });
    }

    // 🔢 Montos reales
    const importeOriginal = Number(pago.importeOriginal || 0);
    const montoInteres = Number(pago.montoInteres || 0);
    const totalReal = importeOriginal + montoInteres;

    const montoPagadoActual = Number(pago.montoPagado || 0);
    const nuevoMontoPagado =
      montoPagadoActual + Number(montoPagado || 0);

    let estadoCuota = "Pendiente";
    let procesado = 0;

    // ✅ LÓGICA CORRECTA
    if (nuevoMontoPagado >= totalReal) {
      estadoCuota = "Pagada";
      procesado = 1;
    } else if (nuevoMontoPagado > 0) {
      estadoCuota = "Parcial";
      procesado = 0;
    }

    await pago.update({
      montoPagado: nuevoMontoPagado,
      estadoCuota,
      procesado,
      observaciones,
      medioPago,
    });

    res.json({
      message: "Pago actualizado correctamente",
      data: pago,
    });
  } catch (error) {
    console.error("❌ Error al actualizar pago:", error);
    res.status(500).json({ message: "Error al actualizar el pago" });
  }
};



export const actualizarInteres = async (req, res) => {
  try {
    const { montoInteres } = req.body;

    if (montoInteres < 0) {
      return res.status(400).json({ message: "Interés inválido" });
    }

    const pago = await PagosCobradores.findByPk(req.params.id);

    if (!pago) {
      return res.status(404).json({ message: "Pago no encontrado" });
    }

    await pago.update({
      montoInteres: Number(montoInteres),
    });

    res.json({
      message: "Interés actualizado",
      data: pago,
    });
  } catch (error) {
    console.error("❌ Error actualizar interés:", error);
    res.status(500).json({ message: "Error al actualizar interés" });
  }
};

// ===============================
// ELIMINAR
// ===============================
export const eliminarPago = async (req, res) => {
  try {
    const pago = await PagosCobradores.findByPk(req.params.id);

    if (!pago) {
      return res.status(404).json({ message: "Pago no encontrado" });
    }

    await pago.destroy();

    res.json({ message: "Pago eliminado correctamente" });

  } catch (error) {
    console.error("❌ Error al eliminar pago:", error);
    res.status(500).json({ message: "Error al eliminar el pago" });
  }
};

// ===============================
// OPCIONAL -> PAGOS PENDIENTES DE PROCESAR
// ===============================


export const obtenerPagosPendientes = async (req, res) => {
  try {
    const pagos = await PagosCobradores.findAll({
      where: {
        estadoCuota: {
          [Op.in]: ["Pendiente", "Parcial"],
        },
      },
      order: [["fechaPago", "ASC"]],
    });

    res.json(pagos);
  } catch (error) {
    console.error("❌ Error al obtener pagos pendientes:", error);
    res.status(500).json({ message: "Error al obtener pagos pendientes" });
  }
};


// ===============================
// OPCIONAL -> MARCAR COMO PROCESADO
// ===============================
export const marcarProcesado = async (req, res) => {
  try {
    const pago = await PagosCobradores.findByPk(req.params.id);

    if (!pago) {
      return res.status(404).json({ message: "Pago no encontrado" });
    }

    pago.procesado = 1;
    await pago.save();

    res.json({
      message: "Pago marcado como procesado",
      data: pago,
    });

  } catch (error) {
    console.error("❌ Error al marcar como procesado:", error);
    res.status(500).json({ message: "Error al procesar el pago" });
  }
};
