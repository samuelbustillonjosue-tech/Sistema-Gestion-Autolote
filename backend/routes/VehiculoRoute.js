const express = require('express');
const pool = require('../config/bd');
const verificarToken = require('../middleware/AuthMiddleware');

const router = express.Router();

const DISPONIBILIDADES = ['Disponible', 'Reservado', 'Vendido'];

// Valida los datos de un vehiculo antes de guardarlos
function validarVehiculo(datos) {
    const { Marca, Modelo, Anio, Precio, Disponibilidad } = datos;
    const anioActual = new Date().getFullYear();

    if (!Marca || !Modelo || !Anio || Precio === undefined || !Disponibilidad) {
        return 'Marca, Modelo, Anio, Precio y Disponibilidad son obligatorios';
    }
    if (!Number.isInteger(Number(Anio)) || Anio < 1900 || Anio > anioActual + 1) {
        return 'El año no es valido';
    }
    if (isNaN(Precio) || Number(Precio) <= 0) {
        return 'El precio debe ser mayor a 0';
    }
    if (!DISPONIBILIDADES.includes(Disponibilidad)) {
        return 'Disponibilidad debe ser: ' + DISPONIBILIDADES.join(', ');
    }
    return null;
}

// GET /api/vehiculos  -> listar con filtros opcionales
// Filtros: ?marca=&modelo=&precioMin=&precioMax=&disponibilidad=
router.get('/vehiculos', verificarToken, async (req, res) => {
    const { marca, modelo, precioMin, precioMax, disponibilidad } = req.query;

    let sql = 'SELECT * FROM vehiculos WHERE 1 = 1';
    const valores = [];

    if (marca) {
        sql += ' AND Marca LIKE ?';
        valores.push('%' + marca + '%');
    }
    if (modelo) {
        sql += ' AND Modelo LIKE ?';
        valores.push('%' + modelo + '%');
    }
    if (precioMin) {
        sql += ' AND Precio >= ?';
        valores.push(precioMin);
    }
    if (precioMax) {
        sql += ' AND Precio <= ?';
        valores.push(precioMax);
    }
    if (disponibilidad) {
        sql += ' AND Disponibilidad = ?';
        valores.push(disponibilidad);
    }

    sql += ' ORDER BY id DESC';

    try {
        const [resultados] = await pool.promise().query(sql, valores);
        return res.status(200).json({
            status: 200,
            message: 'Vehiculos consultados correctamente', data: resultados
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: 500,
            message: 'Error al consultar los vehiculos', data: null
        });
    }
});

// GET /api/vehiculos/:id  -> obtener un vehiculo
router.get('/vehiculos/:id', verificarToken, async (req, res) => {
    try {
        const [resultados] = await pool.promise().query('SELECT * FROM vehiculos WHERE id = ?', [req.params.id]);
        if (resultados.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Vehiculo no encontrado', data: null
            });
        }
        return res.status(200).json({
            status: 200,
            message: 'Vehiculo consultado correctamente', data: resultados[0]
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: 500,
            message: 'Error al consultar el vehiculo', data: null
        });
    }
});

// POST /api/vehiculos  -> registrar
router.post('/vehiculos', verificarToken, async (req, res) => {
    const { Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL } = req.body;

    const errorValidacion = validarVehiculo(req.body);
    if (errorValidacion) {
        return res.status(400).json({
            status: 400,
            message: errorValidacion, data: null
        });
    }

    try {
        const [resultados] = await pool.promise().query(
            'INSERT INTO vehiculos (Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL) VALUES (?,?,?,?,?,?)',
            [Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL || null]
        );
        return res.status(201).json({
            status: 201,
            message: 'Vehiculo registrado correctamente', data: {
                id: resultados.insertId, Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL: imagen_URL || null
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: 500,
            message: 'Error al registrar el vehiculo', data: null
        });
    }
});

// PUT /api/vehiculos/:id  -> modificar
router.put('/vehiculos/:id', verificarToken, async (req, res) => {
    const { Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL } = req.body;

    const errorValidacion = validarVehiculo(req.body);
    if (errorValidacion) {
        return res.status(400).json({
            status: 400,
            message: errorValidacion, data: null
        });
    }

    try {
        const [resultados] = await pool.promise().query(
            'UPDATE vehiculos SET Marca = ?, Modelo = ?, Anio = ?, Precio = ?, Disponibilidad = ?, imagen_URL = ? WHERE id = ?',
            [Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL || null, req.params.id]
        );
        if (resultados.affectedRows === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Vehiculo no encontrado', data: null
            });
        }
        return res.status(200).json({
            status: 200,
            message: 'Vehiculo actualizado correctamente', data: {
                id: Number(req.params.id), Marca, Modelo, Anio, Precio, Disponibilidad, imagen_URL: imagen_URL || null
            }
        });
    } catch (error) {
        console.error(error);
        return res.status(500).json({
            status: 500,
            message: 'Error al actualizar el vehiculo', data: null
        });
    }
});

// DELETE /api/vehiculos/:id  -> eliminar
router.delete('/vehiculos/:id', verificarToken, async (req, res) => {
    try {
        const [resultados] = await pool.promise().query('DELETE FROM vehiculos WHERE id = ?', [req.params.id]);
        if (resultados.affectedRows === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Vehiculo no encontrado', data: null
            });
        }
        return res.status(200).json({
            status: 200,
            message: 'Vehiculo eliminado correctamente', data: null
        });
    } catch (error) {
        console.error(error);
        // Error de llave foranea: el vehiculo esta ligado a ventas, consultas o pruebas de manejo
        if (error.code === 'ER_ROW_IS_REFERENCED_2') {
            return res.status(409).json({
                status: 409,
                message: 'No se puede eliminar: el vehiculo tiene ventas, consultas o pruebas de manejo registradas', data: null
            });
        }
        return res.status(500).json({
            status: 500,
            message: 'Error al eliminar el vehiculo', data: null
        });
    }
});

module.exports = router;
