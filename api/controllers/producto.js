/** 
import { db } from "../database/db.js";

export const getProductos = (_, res) => {
    const q = "SELECT * FROM productos";

    db.query(q, (err, data) => {
        if(err) return res.json(err);

        return res.status(200).json(data);
    });
;}


export const nuevoProducto = (req, res) => {

    const q = 
    "INSERT INTO productos(`descripcion`, `preciocosto`, `precioventa`, `fechaalta`, `fechaedicion`) VALUES (?)";

    const values = [
        req.body.descripcion, 
        req.body.preciocosto,
        req.body.precioventa,
        Date.now(),
        Date.now(),
    ];

    db.query(q, [values], (err) => {
        if (err) return res.json(err);

        return res.status(200).json("Producto creado Correctamente")
    });
};

export const updateProducto = (req, res) => {
    const q = 
    "UPDATE productos SET `descripcion` = ?, `preciocosto` = ?, `precioventa` = ? , `fechaedicion` = NOW() WHERE `idproducto` = ? ";

    const values = [
        req.body.descripcion, 
        req.body.preciocosto,
        req.body.precioventa,
    ]

    db.query(q, [...values, req.params.idproducto], (err) => {
        if (err) return res.json(err);
        
        return res.status(200).json("Producto Actualizado")
    });
};

export const deleteProducto = (req, res) => {
    const q = "DELETE FROM productos WHERE `idproducto` = ?"

    db.query(q, [req.params.idproducto], (err) => {
        if (err) return res.json(err);

        return res.status(200).json("Producto Eliminado")
    })
}

*/