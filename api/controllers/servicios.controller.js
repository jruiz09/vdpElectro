const db = require("../models");
const config = require("../config/auth.config");
const servicios = db.servicio;
const repuestos = db.repuestoPorServicio;
const imagenes = db.imagenesPorServicio;
const Op = db.Sequelize.Op;
const User = db.user;
var bcrypt = require("bcryptjs");

exports.crearServicio = async (req, res) => {
  const servicioCabecera = req.body;
  console.log(servicioCabecera)

  try {
    await servicios
      .create(servicioCabecera, { include: [repuestos, imagenes] })
      .then((data) => {
        res.send({
          message: "Servicio creado correctamente",
          data: data,
        });
      });
  } catch (error) {
    res.json({ message: error.message });
  }
};
exports.obtenerServicioPorId = async (req, res) => {
  const id = req.params.id; // Obtén el ID del servicio desde los parámetros de la solicitud

  try {
    const servicio = await servicios.findByPk(id, {
      include: [repuestos, imagenes] // Incluye las relaciones necesarias en la consulta
    });

    if (!servicio) {
      return res.status(404).json({ message: 'Servicio no encontrado' });
    }

    res.json({ data: servicio });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.ListarServicios = (req, res) => {
  servicios
    .findAll({
      include: [repuestos, imagenes],
      order: [["id", "DESC"]],
    })
    .then((data) => {
      res.send(data);
    })
    .catch((err) => {
      res.status(500).send({
        message: err.message || "Ocurrio un error al traer los servicios",
      });
    });
};

exports.eliminarServicio = (req, res) => {
  const { id } = req.params;

  // Delete the service based on the provided id
  servicios
    .destroy({ where: { id: id } })
    .then((num) => {
      if (num === 1) {
        res.send({
          message: "Servicio eliminado correctamente.",
        });
      } else {
        res.send({
          message: `No se pudo encontrar el servicio con el ID: ${id}.`,
        });
      }
    })
    .catch((err) => {
      res.status(500).send({
        message: `Ocurrió un error al eliminar el servicio con el ID: ${id}.`,
      });
    });
};

exports.modificarServicio = async (req, res) => {
  const { id } = req.params;
  const servicioData = req.body;

  try {
    const servicio = await servicios.findByPk(id);
    if (!servicio) {
      return res.status(404).send({
        message: `No se encontró el servicio con el ID: ${id}`,
      });
    }

    await servicio.update(servicioData, { include: [repuestos] });

    // Elimina todos los repuestos existentes asociados al servicio
    await repuestos.destroy({ where: { idServicio: id } });

    // Crea los nuevos repuestos asociados al servicio
    for (const repuesto of req.body.repuestosPorServicios) {
      await repuestos.create({
        idServicio: repuesto.idServicio,
        cantidad: repuesto.cantidad,
        codigo: repuesto.codigo,
        descripcion: repuesto.descripcion,
        precioUnitario: repuesto.precioUnitario,
      });
    }

    res.send({
      message: "Servicio modificado correctamente",
    });
  } catch (error) {
    res.status(500).send({
      message: `Ocurrió un error al modificar el servicio con el ID: ${id}.`,
    });
    console.log(error);
  }
};


// Api para el crm
exports.ListarServiciosCrm = async (req, res) => {
  console.log(req.headers);
  const username = req.headers?.username;
  const password = req.headers?.password;

  try {
    const user = await User.findOne({
      where: {
        username,
      },
    });
  
    if (!user) {
      return res.status(404).send({ message: "Usuario no encontrado" });
    }
  
    const passwordIsValid = await bcrypt.compare(password, user.password);
  
    if (!passwordIsValid) {
      return res.status(401).send({ message: "Contraseña incorrecta" });
    }
  
  } catch (err) {
    return res.status(500).send({ message: err.message });
  }
  servicios
    .findAll({
      include: repuestos,
      where: { flagCrm: "0" }, // Filtra los registros con crmflag = 0
      order: [["id", "DESC"]],
    })
    .then((data) => {
      if (data.length === 0) {
        res.send({
          message: "No hay registros pendientes de procesar",
          servicios: [],
        }); // Devuelve un array vacío si no hay registros
      } else {
        // Actualiza el campo crmflag a 1 en los registros encontrados
        servicios
          .update({ flagCrm: "1" }, { where: { flagCrm: "0" } })
          .then(() => {
            res.send({
              message: "hay registros pendientes de procesar",
              servicios: data,
            });
          })
          .catch((err) => {
            res.status(500).send({
              message:
                err.message || "Ocurrio un error al actualizar los registros",
            });
          });
      }
    })
    .catch((err) => {
      res.status(500).send({
        message: err.message || "Ocurrio un error al traer los servicios",
      });
    });
};
