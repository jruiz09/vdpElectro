//import prestamosModel from "../models/prestamosModel.js";
//import prestamoDetalleModel from "../models/prestamoDetalle.js";
import { prestamosModel, prestamoDetalleModel } from '../models/asociaciones.js'
import { generarId } from '../helpers/helpers.js'
import { emailPrestamoCreado } from '../helpers/email.js'
import clienteModel from "../models/clienteModel.js";
import { Op, QueryTypes, Sequelize } from 'sequelize';
import db from '../database/db.js';



//** Metodos para el crud */


// Mostrar  todos los registros

export const getPrestamos = async (req, res) => {

    try {

        const prestamos = await prestamosModel.findAll({
            include: prestamoDetalleModel,
            order: [
                ['IdPrestamo', 'DESC'],
            ],
        })

        return res.status(200).json(prestamos);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


//Mostrar prestamos Activos


export const getPrestamosActivos = async (req, res) => {

    try {

        /*
        const prestamos = await prestamosModel.findAll({
            include: prestamoDetalleModel,
            where:{
                Estado: ['Pendiente', 'En Curso', 'Atrasado']
            },
            order: [
                ['IdPrestamo', 'DESC'],
            ],
        })
        */
        const prestamos = await prestamosModel.findAll({
            include: [{
                model: prestamoDetalleModel,
                where: {
                    Estado: {
                        [Op.not]: 'Pago Completo'
                    }
                }
            }],
            where: {
                Estado: ['Pendiente', 'En Curso', 'Atrasado'],

            },

            attributes: [
                [Sequelize.fn('min', Sequelize.literal(`CASE WHEN prestamodetalles.Estado <> 'Pago Completo' THEN prestamodetalles.FechaVencimiento ELSE NULL END`))
                    //Sequelize.col('prestamodetalles.FechaVencimiento'))
                    , 'fechaMinimaVencimiento'],
  [Sequelize.fn('min', Sequelize.literal(`CASE WHEN prestamodetalles.Estado <> 'Pago Completo' THEN prestamodetalles.FechaPago ELSE NULL END`))
                    //Sequelize.col('prestamodetalles.FechaVencimiento'))
                    , 'fechaMinimaPago'],
                'IdPrestamo',
                "Cliente",
                'Modalidad',
                'TasaInteres',
                'ImporteCredito',
                'CantCuotas',
                'CoutasPagas',
                'ImporteCuota',
                'importeTotal',
                'PorcentajeInteres',
                'InteresPagos',
                'DiasdeGracia',
                'Estado',
                'FechaAlta',
                'FechaEdicion',
                'IdCliente',
                'idTransaccionApi'


            ],
            order: [
                ['fechaMinimaPago', 'ASC']
            ],
            group: ['prestamos.IdPrestamo', 'prestamodetalles.IdPrestamoDetalle'],
        });

        return res.status(200).json(prestamos);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


//Mostrar prestamos Activos


export const getPrestamosFinalizados = async (req, res) => {

    try {

        const prestamos = await prestamosModel.findAll({
            include: prestamoDetalleModel,
            where: {
                Estado: ['Finalizado']
            },
            order: [
                ['IdPrestamo', 'DESC'],
            ],
        })

        return res.status(200).json(prestamos);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}

// Mostrar  un registro 
export const getPrestamo = async (req, res) => {

    try {
        const prestamo = await prestamosModel.findAll({
            where: {
                IdPrestamo: req.params.IdPrestamo
            },
            include: prestamoDetalleModel,
        })
        return res.status(200).json(prestamo);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}

// crear un registro

export const addPrestamo = async (req, res) => {

    try {
        //Genera id unico
        req.body.idTransaccionApi = await generarId()

        //Creo cabecera
        await prestamosModel.create(req.body)

        //Busco el prestamo generado 
        const busquedaIdPrestamo = await prestamosModel.findOne({
            where: {
                idTransaccionApi: req.body.idTransaccionApi
            }
        })

        //Obtengo id de prestamo generado
        const idPrestamo = busquedaIdPrestamo.dataValues.IdPrestamo

        //Obtengo cantidad de lineas a generar en el detalle
        const lineas = req.body.CantCuotas

        //Obtengo fecha de alta del mensaje
        const fechaPago = new Date(busquedaIdPrestamo.dataValues.FechaAlta)


        // Obtengo dias de modalidad de pago.
        const diasModalidadPago = parseInt(req.body.Modalidad)

        //Obtengo dias de gracia
        const diasGracia = parseInt(req.body.DiasdeGracia)


        const bodyDetalle = {
            IdPrestamo: idPrestamo,
            Estado: "Pendiente",
            CuotaOriginal: req.body.ImporteCuota,
            CoutaConInteres: 0,
            MontoPago: 0,
            PorcentajeInteres: req.body.PorcentajeInteres,

        }
        // verifico si la modalidad no es  quincenal
        if (diasModalidadPago != 15) {
            let fechaVenc = new Date(fechaPago)
            for (let i = 1; i <= lineas; i++) {
                console.log("Iteración número " + i);
                bodyDetalle.Cuota = i

                if (i >= 1) {

                    fechaVenc.setDate(fechaPago.getDate() + diasModalidadPago + diasGracia)

                    fechaPago.setDate(fechaPago.getDate() + diasModalidadPago)


                } else {
                    fechaVenc.setDate(fechaPago.getDate())
                }

                //genero detalle
                bodyDetalle.FechaPago = fechaPago
                bodyDetalle.FechaVencimiento = fechaVenc
                await prestamoDetalleModel.create(bodyDetalle)
            }
        } else {
            //modalidad quincenal
            try {
                let fechaVenc = new Date(fechaPago)
                for (let i = 1; i <= lineas; i++) {
                    console.log("Iteración número " + i);
                     console.log("Fecha de pago => ", fechaPago)   
                    const diaDelMes = fechaPago.getDate();
                    console.log("Dia del mes", diaDelMes)
                    const limitePago = 15;

                    let fechaPagoFinal

                    bodyDetalle.Cuota = i

                    if (diaDelMes <= limitePago) {

                        fechaPagoFinal = new Date(fechaPago.getFullYear(), fechaPago.getMonth(), 20);
                        console.log ("Fecha Final pago 20", fechaPagoFinal)
                        fechaPago.setDate(fechaPagoFinal.getDate())
                        console.log (fechaPago)
                        if (i == 1) {
                            fechaVenc = new Date(fechaPagoFinal.getFullYear(), fechaPagoFinal.getMonth(), 20);
                           
                        }
                        if (i > 1) {
                            fechaVenc = new Date(fechaPagoFinal.getFullYear(), fechaPagoFinal.getMonth(), 20 + busquedaIdPrestamo.dataValues.DiasdeGracia ) 
                            
                        }

                    } else {
                        
                        fechaPagoFinal = new Date(fechaPago.getFullYear(), fechaPago.getMonth() + 1, 5);
                        console.log("Fecha Pago Final 5 --> " , fechaPago)
                        console.log("Fecha Pago 5 --> " , fechaPagoFinal)
                        fechaPago.setDate(fechaPagoFinal.getDate())
                        fechaPago.setMonth(fechaPagoFinal.getMonth())
                        fechaPago.setFullYear(fechaPagoFinal.getFullYear())

                        console.log (fechaPagoFinal)
                        if (i == 1) {
                            fechaVenc = new Date(fechaPagoFinal.getFullYear(), fechaPagoFinal.getMonth() , 5)
                           
                        }
                        if (i > 1) {
                            fechaVenc = new Date(fechaPagoFinal.getFullYear(), fechaPagoFinal.getMonth(), 5 + busquedaIdPrestamo.dataValues.DiasdeGracia ) 
                           
                        }
                    }
                    
                    /*
                    if (i == 1) {
                        fechaVenc.setDate(fechaPagoFinal.getDate())
                    }
                    if (i > 1) {
                        fechaVenc.setDate(fechaPagoFinal.getDate() + busquedaIdPrestamo.dataValues.DiasdeGracia)
                    }
                    */

                    //genero detalle
                    bodyDetalle.FechaPago = fechaPagoFinal
                    bodyDetalle.FechaVencimiento = fechaVenc
                    await prestamoDetalleModel.create(bodyDetalle)

                }
            } catch (error) {
                res.json({ message: error.message })
            }


        }

        //enviar mail con datos del prestamo
        const cliente = await clienteModel.findOne({
            where: {
                IdCliente: req.body.IdCliente
            }
        })
        const det = await prestamoDetalleModel.findAll({
            where: {
                IdPrestamo: idPrestamo
            }
        })

        if (cliente.email) {
            console.log("enviar Mail")

            const datosEmail = {
                email: cliente.email,
                cliente: cliente,
                subject: `Nuevo prestamo generado a nombre de ${cliente.Nombre} ${cliente.Apellido} DNI ${cliente.DNI}`,
                fecha: busquedaIdPrestamo.dataValues.FechaAlta,
                prestamo: req.body,
                detallePrestamo: det
            }
            emailPrestamoCreado(datosEmail)
        } else {
            console.log("no envia Mail")
        }
        res.json({
            "message": "prestamo creado correctamente",
            "Prestamo": busquedaIdPrestamo.dataValues
        })
    } catch (error) {
        res.json({ message: error.message })
    }

};


//Actualizar un registro

export const updatePrestamo = async (req, res) => {
    try {
        await prestamosModel.update(req.body, {
            where: {
                IdPrestamo: req.params.IdPrestamo
            }
        })
        res.json({
            "message": "prestamo actualizado correctamente"
        })
    } catch (error) {
        res.json({ message: error.message })
    }
};


//Eliminar un registro
export const deletePrestamo = async (req, res) => {
    try {
        await prestamosModel.destroy({
            where: { IdPrestamo: req.params.IdPrestamo }
        })
        await prestamoDetalleModel.destroy({
            where: { IdPrestamo: req.params.IdPrestamo }
        })
        res.json({
            "message": "prestamo eliminado correctamente"
        })
    } catch (error) {
        res.json({ message: error.message })
    }
}





//dashboarprestamos

export const getDashPrestamosActivos = async (req, res) => {

    try {
        const sqlquery = 'Select * from `vw_dash_prestamos`'
        const prestamoDash = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(prestamoDash);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


//dashboarprestamos

export const getPrestamosxMes = async (req, res) => {

    try {
        const sqlquery = 'Select * from `prestamosxMes`'
        const prestamoDash = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(prestamoDash);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}



//dashboarprestamos

export const getPrestamosDiarios = async (req, res) => {

    try {
        const sqlquery = 'Select * from `prestamosDiarios`'
        const PrestamosDiarios = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(PrestamosDiarios);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


//dashboarprestamos

export const getPrestamosDiariosDetalles = async (req, res) => {

    try {
        const sqlquery = 'Select * from `prestamosDiariosDetalles`'
        const PrestamosDiariosDetalles = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(PrestamosDiariosDetalles);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}



//dashboarprestamos

export const getProximosVencimientos = async (req, res) => {

    try {
        const sqlquery = 'Select * from `proximosvencimientos`'
        const ProximosVencimientos = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ProximosVencimientos);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}




//dashboarprestamos

export const getResumenProximosVencimientos = async (req, res) => {

    try {
        const sqlquery = 'Select * from `ResumenProximosVencimientos`'
        const ResProximosVencimientos = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResProximosVencimientos);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}



export const getGananciaReal = async (req, res) => {

    try {
        const sqlquery = 'Select * from `gananciarealprestamos`'
        const ResGanaciaReal = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResGanaciaReal);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}




export const getGananciaRealMesencurso = async (req, res) => {

    try {
        const sqlquery = 'Select * from `gananciarealmesencurso`'
        const ResGanaciaReal = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResGanaciaReal);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}

export const getGananciaRealMesencursoVentas = async (req, res) => {

    try {
        const sqlquery = 'Select * from `gananciarealventasencurso`'
        const ResGanaciaReal = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResGanaciaReal);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


export const getGananciaRealVentas = async (req, res) => {

    try {
        const sqlquery = 'Select * from `gananciarealventas`'
        const ResGanaciaReal = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResGanaciaReal);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


export const getMediosPago = async (req, res) => {

    try {
        const sqlquery = 'Select * from `informemediospago`'
        const ResGanaciaReal = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResGanaciaReal);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}



// Mostrar lista
export const getBuscarPrestamos = async (req, res) => {

    try {

        const Estado = req.params.Estado;
        const FechaDesde = req.params.FechaDesde;
        const FechaHasta = req.params.FechaHasta;
        if (Estado != 'X') {
            const prestamo = await prestamosModel.findAll({
                include: prestamoDetalleModel,
                where: {

                    [Op.and]: [
                        {
                            Estado: {
                                [Op.in]: [Estado]
                            }
                        },
                        {
                            FechaAlta: {
                                [Op.between]: [FechaDesde, FechaHasta]
                            }
                        }
                    ]
                },
                
                attributes: [
                    [Sequelize.fn('min', Sequelize.literal(`CASE WHEN prestamodetalles.Estado <> 'Pago Completo' THEN prestamodetalles.FechaVencimiento ELSE prestamodetalles.FechaVencimiento END`))
                        //Sequelize.col('prestamodetalles.FechaVencimiento'))
                        , 'fechaMinimaVencimiento'],
                        [Sequelize.fn('max', Sequelize.literal(`prestamos.medioPago`)), 'MedioPago'],
                    'IdPrestamo',
                    "Cliente",
                    'Modalidad',
                    'TasaInteres',
                    'ImporteCredito',
                    'CantCuotas',
                    'CoutasPagas',
                    'ImporteCuota',
                    'importeTotal',
                    'PorcentajeInteres',
                    'InteresPagos',
                    'DiasdeGracia', 
                    'Estado',
                    'FechaAlta',
                    'FechaEdicion',
                    'IdCliente',
                    'idTransaccionApi',
    
    
                ],
                order: [
                    ['IdPrestamo', 'DESC']
                ],
                group: ['prestamos.IdPrestamo', 'prestamodetalles.IdPrestamoDetalle']
            })
            return res.status(200).json(prestamo);
        }
        else {
            const prestamo = await prestamosModel.findAll({
                include: prestamoDetalleModel,
                where: {

                    [Op.and]: [
                        {
                            Estado: {
                                [Op.notIn]: [Estado]
                            }
                        },
                        {
                            FechaAlta: {
                                [Op.between]: [FechaDesde, FechaHasta]
                            }
                        }
                    ]
                },
                attributes: [
                    [Sequelize.fn('min', Sequelize.literal(`CASE WHEN prestamodetalles.Estado <> 'Pago Completo' THEN prestamodetalles.FechaVencimiento ELSE prestamodetalles.FechaVencimiento END`))
                        //Sequelize.col('prestamodetalles.FechaVencimiento'))
                        , 'fechaMinimaVencimiento'],
                        [Sequelize.fn('max', Sequelize.literal(`prestamos.medioPago`)), 'MedioPago'],
                    'IdPrestamo',
                    "Cliente",
                    'Modalidad',
                    'TasaInteres',
                    'ImporteCredito',
                    'CantCuotas',
                    'CoutasPagas',
                    'ImporteCuota',
                    'importeTotal',
                    'PorcentajeInteres',
                    'InteresPagos',
                    'DiasdeGracia', 
                    'Estado',
                    'FechaAlta',
                    'FechaEdicion',
                    'IdCliente',
                    'idTransaccionApi',
    
    
                ],
                order: [
                    ['IdPrestamo', 'DESC']
                ],
                group: ['prestamos.IdPrestamo', 'prestamodetalles.IdPrestamoDetalle']
            })
            return res.status(200).json(prestamo);
        }

    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}