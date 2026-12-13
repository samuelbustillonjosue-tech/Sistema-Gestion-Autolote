
const express = require('express');
const router = express.Router();
const pool = require('../config/bd');
const verificarToken = require('../middleware/AuthMiddleware');



// GET - Listar ventas con datos del vehículo y comprador
router.get('/', verificarToken, (req, res) => {

    const sql = `
        SELECT
            ve.*,
            CONCAT(v.Marca, ' ', v.Modelo) AS Vehiculo,
            v.Anio AS AnioVehiculo,
            CONCAT(c.Nombre, ' ', c.Apellido) AS Cliente,
            CONCAT(u.Nombre, ' ', u.Apellido) AS Vendedor
        FROM ventas ve
        INNER JOIN vehiculos v ON ve.id_vehiculo = v.id
        INNER JOIN clientes c ON ve.id_cliente = c.id
        INNER JOIN usuarios u ON ve.id_vendedor = u.id
        ORDER BY ve.id DESC
    `;

    pool.query(sql, (error, resultados) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar las ventas',
                data: null
            });
        }

        return res.status(200).json({
            status: 200,
            message: 'Ventas consultadas correctamente',
            data: resultados
        });

    });

});

 // GET - Buscar venta por ID
router.get('/:id', verificarToken, (req, res) => {

    const id = req.params.id;

    const sql = 'SELECT * FROM ventas WHERE id = ?';

    pool.query(sql, [id], (error, resultados) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar la venta',
                data: null
            });
        }

        if (resultados.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Venta no encontrada',
                data: null
            });
        }

        return res.status(200).json({
            status: 200,
            message: 'Venta encontrada correctamente',
            data: resultados[0]
        });

    });

});
 // POST - Registrar venta con cálculo automático
router.post('/', verificarToken, (req, res) => {

    const { Fecha_Venta, id_vehiculo, id_cliente } = req.body;

    const id_vendedor = req.usuario.id;

    if (!Fecha_Venta || !id_vehiculo || !id_cliente) {
        return res.status(400).json({
            status: 400,
            message: 'Todos los campos son obligatorios',
            data: null
        });
    }

    if (!Number.isInteger(id_vehiculo) || id_vehiculo <= 0 ||
        !Number.isInteger(id_cliente) || id_cliente <= 0 ||
        !/^\d{4}-\d{2}-\d{2}$/.test(Fecha_Venta)) {
        return res.status(400).json({
            status: 400,
            message: 'Datos de venta invalidos',
            data: null
        });
    }

    const tasa = Number(process.env.TASA_IMPUESTO);

    if (!Number.isFinite(tasa) || tasa < 0 || tasa > 1) {
        return res.status(500).json({
            status: 500,
            message: 'Tasa de impuesto no configurada',
            data: null
        });
    }

    const sql = 'SELECT Precio FROM vehiculos WHERE id = ?';

    pool.query(sql, [id_vehiculo], (error, vehiculos) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar el vehiculo',
                data: null
            });
        }

        if (vehiculos.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Vehiculo no encontrado',
                data: null
            });
        }

        const precio = Number(vehiculos[0].Precio);
        const Impuestos = Number((precio * tasa).toFixed(2));
        const Precio_Total = Number((precio + Impuestos).toFixed(2));

        if (!Number.isFinite(Precio_Total) || Precio_Total > 99999999.99) {
            return res.status(400).json({
                status: 400,
                message: 'Precio total fuera del rango permitido',
                data: null
            });
        }

        const insertar = `INSERT INTO ventas
            (Fecha_Venta, id_vehiculo, id_cliente,
             id_vendedor, Precio_Total, Impuestos)
            VALUES (?, ?, ?, ?, ?, ?)`;

        pool.query(insertar, [
            Fecha_Venta, id_vehiculo, id_cliente,
            id_vendedor, Precio_Total, Impuestos
        ], (error, resultado) => {

            if (error) {
                return res.status(
                    error.code === 'ER_NO_REFERENCED_ROW_2' ? 400 : 500
                ).json({
                    status: error.code === 'ER_NO_REFERENCED_ROW_2' ? 400 : 500,
                    message: 'Error al registrar la venta',
                    data: null
                });
            }

            return res.status(201).json({
                status: 201,
                message: 'Venta registrada correctamente',
                data: {
                    id: resultado.insertId,
                    precio,
                    Impuestos,
                    Precio_Total
                }
            });

        });
    });
});


 // PUT - Actualizar una venta
router.put('/:id', verificarToken, (req, res) => {

    const id = req.params.id;

    const {
        Fecha_Venta,
        id_vehiculo,
        id_cliente,
        id_vendedor,
        Precio_Total,
        Impuestos
    } = req.body;

    if (!Fecha_Venta || !id_vehiculo || !id_cliente ||
        !id_vendedor || Precio_Total == null || Impuestos == null) {

        return res.status(400).json({
            status: 400,
            message: 'Todos los campos son obligatorios',
            data: null
        });
    }

    const sql = `UPDATE ventas SET
        Fecha_Venta = ?,
        id_vehiculo = ?,
        id_cliente = ?,
        id_vendedor = ?,
        Precio_Total = ?,
        Impuestos = ?
        WHERE id = ?`;

    pool.query(sql, [
        Fecha_Venta,
        id_vehiculo,
        id_cliente,
        id_vendedor,
        Precio_Total,
        Impuestos,
        id
    ], (error, resultados) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al actualizar la venta',
                data: null
            });
        }

        if (resultados.affectedRows === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Venta no encontrada',
                data: null
            });
        }

        return res.status(200).json({
            status: 200,
            message: 'Venta actualizada correctamente',
            data: null
        });

    });

});


 // DELETE - Eliminar una venta
router.delete('/:id', verificarToken, (req, res) => {

    const id = req.params.id;

    const sql = 'DELETE FROM ventas WHERE id = ?';

    pool.query(sql, [id], (error, resultados) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al eliminar la venta',
                data: null
            });
        }

        if (resultados.affectedRows === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Venta no encontrada',
                data: null
            });
        }

        return res.status(200).json({
            status: 200,
            message: 'Venta eliminada correctamente',
            data: null
        });

    });

});
module.exports = router;
