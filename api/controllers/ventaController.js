import VentaModel  from "../models/ventaModel.js";
import VentaDetalleModel  from "../models/ventaDetalleModel.js";
import ventaCuotasModel  from "../models/ventaCoutasModel.js";
import {generarId} from '../helpers/helpers.js'
import {ventaModel as ventaModelCompleto, ventaCoutasModel as ventaCoutasModelCompleto
        ,ventaDetalleModel as ventaDetalleModelCompleto,
        ventaModel} from    '../models/asociaciones.js'
        import db from '../database/db.js';
        import { Op, QueryTypes, Sequelize  } from 'sequelize';


// Mostrar  todos los registros

export const getventas = async ( req, res) => {

    try {
        
        const ventas = await ventaModelCompleto.findAll({
            include: [ventaCoutasModelCompleto,ventaDetalleModelCompleto],
            order: [
                ['IdVenta', 'DESC'],
            ],
        })
        
        return res.status(200).json(ventas);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}


export const getventasFinalizadas = async ( req, res) => {

    try {
        
        const ventas = await ventaModelCompleto.findAll({
            include: [ventaCoutasModelCompleto,ventaDetalleModelCompleto],
            where:{
                Estado: ['Finalizado']
            },
            order: [
                ['IdVenta', 'DESC'],
            ],
        })
        
        return res.status(200).json(ventas);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}


export const getVentasEnCurso = async ( req, res) => {

    try {
        
        const ventas = await ventaModelCompleto.findAll({
            include: [{
                model: ventaCoutasModelCompleto,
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
                [Sequelize.fn('min', Sequelize.literal(`CASE WHEN ventacuotas.Estado <> 'Pago Completo' THEN ventacuotas.FechaVencimiento ELSE NULL END`))
                    //Sequelize.col('ventacuotas.FechaVencimiento'))
                    , 'fechaMinimaVencimiento'],
                    [Sequelize.fn('min', Sequelize.literal(`CASE WHEN ventacuotas.Estado <> 'Pago Completo' THEN ventacuotas.FechaPago ELSE NULL END`))
                    //Sequelize.col('ventacuotas.FechaVencimiento'))
                    , 'fechaMinimaPago'],
                'IdVenta',
                "Cliente",
                'Modalidad',
                'TasaInteres',
                'ImporteVenta',
                'CantCuotas',
                'CuotasPagas',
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
            group: ['ventas.IdVenta', 'ventacuotas.IdVentaCuota'],
        });


        
        return res.status(200).json(ventas);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

// Mostrar  un registro 
export const getVenta = async ( req, res) => {

    try {
        
        const ventas = await ventaModelCompleto.findOne({
            where:{
                IdVenta: req.params.IdVenta
            },
            include: [ventaCoutasModelCompleto,ventaDetalleModelCompleto],
            order: [
                ['IdVenta', 'DESC'],
            ],
        })
        
        return res.status(200).json(ventas);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
;}

export const addVenta = async ( req, res) => {
    
    try {
        //Genera id unico
        req.body.idTransaccionApi = await generarId()

        //Separo detalles
        const detalleVentas =  req.body.detalleventas[0]

        // Separo cabecera del detalle
        delete req.body.detalleventas;

        // Obtengo dias de modalidad de pago.
        const diasModalidadPago = parseInt(req.body.Modalidad)
        
        // Verifico si el pago es al contado
        let pagoContado = false

        if (diasModalidadPago == 0){
            pagoContado = true
        }

        //Si es pago contado actualizo el estado a Finalizado
        if(pagoContado){
            req.body.Estado = 'Finalizado'
        }

        //Creo cabecera
        await VentaModel.create(req.body)

        //Busco el prestamo generado 
        const busquedaIdPrestamo= await VentaModel.findOne({
            where:{
                idTransaccionApi: req.body.idTransaccionApi
            }
        })

        //Obtengo id de prestamo generado
        const idVenta = busquedaIdPrestamo.dataValues.IdVenta

        //Obtengo cantidad de lineas a generar en el detalle
        const lineas = req.body.CantCuotas 

        //Obtengo fecha de alta del mensaje
        const fechaPago = new Date (busquedaIdPrestamo.dataValues.FechaAlta)

        // si el pago es al contado no genero los detalles de la cuota
         if (!pagoContado){

            const bodyDetalle ={
                IdVenta: idVenta,
                Estado: "Pendiente",
                CuotaOriginal: req.body.ImporteCuota,
                CoutaConInteres: 0,
                MontoPago: 0,
                PorcentajeInteres: req.body.PorcentajeInteres,
    
            }
    
             // verifico si la modalidad no es  quincenal
             if (diasModalidadPago != 15){
                let fechaVenc = new Date(fechaPago)
                for (let i = 1; i <= lineas; i++) {
                    console.log("Iteración número " + i);
                    bodyDetalle.Cuota = i
                    
                    if(i >=1){
                        fechaVenc.setDate(fechaPago.getDate() + diasModalidadPago +  busquedaIdPrestamo.dataValues.DiasdeGracia)

                        fechaPago.setDate(fechaPago.getDate() + diasModalidadPago)

                    }else{
                        fechaVenc.setDate(fechaPago.getDate())
                    }
                
                    //genero detalle
                    bodyDetalle.FechaPago = fechaPago
                    bodyDetalle.FechaVencimiento = fechaVenc 
                    await ventaCuotasModel.create(bodyDetalle)
                }
            } else{
                //modalidad quincenal
                try {
                    let fechaVenc = new Date(fechaPago)
                    for (let i = 1; i <= lineas; i++) {
                        console.log("Iteración número " + i);
                        
                        const diaDelMes = fechaPago.getDate();
                        const limitePago = 15;
                     
                        let fechaPagoFinal
    
                        bodyDetalle.Cuota = i
                       
                        if (diaDelMes <= limitePago) {

                            fechaPagoFinal = new Date(fechaPago.getFullYear(), fechaPago.getMonth(), 20);
                            console.log (fechaPagoFinal)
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
                       
                        //genero detalle
                        bodyDetalle.FechaPago = fechaPagoFinal
                        bodyDetalle.FechaVencimiento = fechaVenc 
                        await ventaCuotasModel.create(bodyDetalle)
                         
                    }
                } catch (error) {
                    res.json({message:error.message})
                } 
              
               
            }
         }
        
        //Genero detalles de venta 
       
        detalleVentas.forEach( async obj => {
                try {
                console.log(obj)
                obj.IdVenta = idVenta 
                console.log(obj.IdVenta)   
                await VentaDetalleModel.create(obj)
                } catch (error) {
                console.log(error)
                res.json({message:error.message})
                }
          });

          const ventascompleto = await ventaModelCompleto.findOne({
            where:{
                IdVenta: idVenta
            },
            include: [ventaCoutasModelCompleto,ventaDetalleModelCompleto],
            order: [
                ['IdVenta', 'DESC'],
            ],
        })
        
        res.json({
            "message": "Venta creada correctamente",
            "Prestamo":busquedaIdPrestamo.IdVenta,
            "Venta": {ventascompleto}
        });
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
}

//Eliminar un registro
export const deleteVenta = async (req, res) => {
    try {
        await ventaModel.destroy({
            where:{ IdVenta: req.params.IdVenta}
        })
        await VentaDetalleModel.destroy({
            where:{ IdVenta: req.params.IdVenta}
        })
        await ventaCuotasModel.destroy({
            where:{ IdVenta: req.params.IdVenta}
        })
        res.json({
            "message": "prestamo eliminado correctamente"
        })
    } catch (error) {
        res.json({message:error.message})
    }
}



//dashventas

export const getVentasxMes = async ( req, res) => {

    try {
        const sqlquery = 'Select * from `VentasxMes`'
        const prestamoDash = await db.query( sqlquery, 
        { type: QueryTypes.SELECT });
        

        return res.status(200).json(prestamoDash);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}

export const getVentasActivasxMes = async ( req, res) => {

    try {
        const sqlquery = 'Select * from `vw_ventasactivasxmes`'
        const prestamoDash = await db.query( sqlquery, 
        { type: QueryTypes.SELECT });
        

        return res.status(200).json(prestamoDash);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}



//dashventas

export const getVentasDiarias = async ( req, res) => {

    try {
        const sqlquery = 'Select * from `ventasDiarias`'
        const ventasdiarias = await db.query( sqlquery, 
        { type: QueryTypes.SELECT });
        

        return res.status(200).json(ventasdiarias);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}



//dashventas

export const getVentasDiariasDetalle = async ( req, res) => {

    try {
        const sqlquery = 'Select * from `ventasDiariasDetalles`'
        const ventasdiariasdetalle = await db.query( sqlquery, 
        { type: QueryTypes.SELECT });
        

        return res.status(200).json(ventasdiariasdetalle);
    } catch (error) {
        console.log(error)
        res.json({message:error.message})
    }
 
;}


//dashboarprestamos

export const getDashVentas = async (req, res) => {

    try {
        const sqlquery = 'Select * from `vw_dash_ventas`'
        const ventasDash = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ventasDash);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}



//dashboarprestamos

export const getProximosVencimientos = async (req, res) => {

    try {
        const sqlquery = 'Select * from `proximosvencimientosventas`'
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
        const sqlquery = 'Select * from `ResumenProximosVencimientosVentas`'
        const ResProximosVencimientos = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ResProximosVencimientos);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}


// Mostrar lista
export const getBuscarVentas = async (req, res) => {

    try {

        const Estado = req.params.Estado;
        const FechaDesde = req.params.FechaDesde;
        const FechaHasta = req.params.FechaHasta;
        if (Estado != 'X') {
            const ventas = await ventaModelCompleto.findAll({
                include: [ventaCoutasModelCompleto,ventaDetalleModelCompleto],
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
                
                order: [
                    ['IdVenta', 'DESC']
                ]
            })
            return res.status(200).json(ventas);
        }
        else {
            const ventas = await ventaModelCompleto.findAll({
                include: [ventaCoutasModelCompleto,ventaDetalleModelCompleto],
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
                }
              ,
                order: [
                    ['IdVenta', 'DESC']
                ]
            })
            return res.status(200).json(ventas);
        }

    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}



export const getVentasActivas = async (req, res) => {

    try {
        const sqlquery = 'Select * from `vw_dash_ventasactivas` '
        const ventasDashActivas = await db.query(sqlquery,
            { type: QueryTypes.SELECT });


        return res.status(200).json(ventasDashActivas);
    } catch (error) {
        console.log(error)
        res.json({ message: error.message })
    }

    ;
}
