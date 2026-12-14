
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

    const venta = req.body || {};
    venta.id = Number(req.params.id);

    // Validar campos obligatorios
    if (!venta.Fecha_Venta || !venta.id_vehiculo ||
        !venta.id_cliente || !venta.id) {

        return res.status(400).json({
            status: 400,
            message: 'Todos los campos son obligatorios',
            data: null
        });
    }

    // Validar que los ID sean enteros positivos
    if (!Number.isInteger(venta.id) || venta.id <= 0 ||
        !Number.isInteger(venta.id_vehiculo) || venta.id_vehiculo <= 0 ||
        !Number.isInteger(venta.id_cliente) || venta.id_cliente <= 0) {

        return res.status(400).json({
            status: 400,
            message: 'Los ID deben ser numeros enteros positivos',
            data: null
        });
    }

    // Validar fecha
    if (typeof venta.Fecha_Venta !== 'string' ||
        !/^\d{4}-\d{2}-\d{2}$/.test(venta.Fecha_Venta)) {

        return res.status(400).json({
            status: 400,
            message: 'La fecha debe tener formato AAAA-MM-DD',
            data: null
        });
    }

    const fecha = new Date(venta.Fecha_Venta);

    if (isNaN(fecha.getTime()) ||
        fecha.toISOString().slice(0, 10) !== venta.Fecha_Venta) {

        return res.status(400).json({
            status: 400,
            message: 'La fecha ingresada no es valida',
            data: null
        });
    }

    // Comprobar si la venta existe
    const sqlVenta = 'SELECT id FROM ventas WHERE id = ?';

    pool.query(sqlVenta, [venta.id], (err, ventas) => {

        if (err) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar la venta',
                data: null
            });
        }

        if (ventas.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Venta no encontrada',
                data: null
            });
        }

        // Consultar el precio del vehículo
        const sqlVehiculo = 'SELECT Precio FROM vehiculos WHERE id = ?';

        pool.query(sqlVehiculo, [venta.id_vehiculo], (err, vehiculos) => {

            if (err) {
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

            // Obtener el precio y la tasa
            const precio = Number(vehiculos[0].Precio);
            const tasa = Number(process.env.TASA_IMPUESTO);

            // Validar precio
            if (!Number.isFinite(precio) || precio < 0) {
                return res.status(400).json({
                    status: 400,
                    message: 'Precio del vehiculo invalido',
                    data: null
                });
            }

            // Validar tasa de impuesto
            if (!Number.isFinite(tasa) || tasa < 0 || tasa > 1) {
                return res.status(500).json({
                    status: 500,
                    message: 'Tasa de impuesto no configurada',
                    data: null
                });
            }

            // Calcular impuestos y precio total
            const Impuestos = Number((precio * tasa).toFixed(2));
            const Precio_Total = Number((precio + Impuestos).toFixed(2));

            // Validar resultados y limite de MySQL
            if (!Number.isFinite(Impuestos) ||
                !Number.isFinite(Precio_Total) ||
                Precio_Total > 99999999.99) {

                return res.status(400).json({
                    status: 400,
                    message: 'Precio total fuera del rango permitido',
                    data: null
                });
            }

            // Actualizar la venta
            const sql = `UPDATE ventas SET
                Fecha_Venta = ?,
                id_vehiculo = ?,
                id_cliente = ?,
                Precio_Total = ?,
                Impuestos = ?
                WHERE id = ?`;

            pool.query(sql, [
                venta.Fecha_Venta,
                venta.id_vehiculo,
                venta.id_cliente,
                Precio_Total,
                Impuestos,
                venta.id
            ], (err, results) => {

                if (err) {

                    // Error de clave foranea
                    if (err.code === 'ER_NO_REFERENCED_ROW_2') {
                        return res.status(400).json({
                            status: 400,
                            message: 'El cliente o vehiculo no existe',
                            data: null
                        });
                    }

                    return res.status(500).json({
                        status: 500,
                        message: 'Error al actualizar la venta',
                        data: null
                    });
                }

                // Comprobar si se actualizo el registro
                if (results.affectedRows === 0) {

                    pool.query(sqlVenta, [venta.id], (err, registros) => {

                        if (err) {
                            return res.status(500).json({
                                status: 500,
                                message: 'Error al verificar la venta',
                                data: null
                            });
                        }

                        if (registros.length === 0) {
                            return res.status(404).json({
                                status: 404,
                                message: 'Venta no encontrada',
                                data: null
                            });
                        }

                        return res.status(200).json({
                            status: 200,
                            message: 'La venta ya tiene estos datos',
                            data: {
                                id: venta.id,
                                Impuestos: Impuestos,
                                Precio_Total: Precio_Total
                            }
                        });
                    });

                    return;
                }

                return res.status(200).json({
                    status: 200,
                    message: 'Venta actualizada con exito',
                    data: {
                        id: venta.id,
                        Impuestos: Impuestos,
                        Precio_Total: Precio_Total
                    }
                });

            });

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
