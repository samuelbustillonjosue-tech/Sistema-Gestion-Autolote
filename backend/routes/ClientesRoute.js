const express = require('express');
const router = express.Router();
const pool = require('../config/bd');
const authMiddleware = require('../middleware/AuthMiddleware');

function validarId(id) {
    return Number.isInteger(Number(id)) && Number(id) > 0;
}

function validarFecha(fecha) {
    if (typeof fecha !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(fecha)) {
        return false;
    }

    const [anio, mes, dia] = fecha.split('-').map(Number);
    const fechaReal = new Date(Date.UTC(anio, mes - 1, dia));

    return fechaReal.getUTCFullYear() === anio && fechaReal.getUTCMonth() === mes - 1 && fechaReal.getUTCDate() === dia;
}

function validarCorreoExistente(correo, id = null) {
    return new Promise((resolve) => {
        let sql = 'SELECT id FROM clientes WHERE Correo = ?';
        const params = [correo];

        if (id !== null) {
            sql += ' AND id <> ?';
            params.push(id);
        }

        pool.query(sql, params, (err, results) => {
            if (err) {
                console.log('Ocurrio un error en la validacion del correo.');
                resolve(-1);
            } else {
                resolve(results.length > 0 ? 1 : 0);
            }
        });
    });
}

// GET clientes
router.get('/clientes', authMiddleware, (req, res) => {
    const sql = 'SELECT id, Nombre, Apellido, Correo, Telefono, Direccion FROM clientes';

    pool.query(sql, (err, results) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error inesperado, intentalo mas tarde.'});
        } else {
            return res.status(200).json({status:200, message:'Clientes obtenidos con exito.', data:results});
        }
    });
});

// POST clientes
router.post('/clientes', authMiddleware, async (req, res) => {
    const cliente = req.body;

    if (typeof cliente.Nombre !== 'string' || !cliente.Nombre.trim() || typeof cliente.Apellido !== 'string' || !cliente.Apellido.trim() || typeof cliente.Correo !== 'string' || !cliente.Correo.trim()) {
        return res.status(400).json({status:400, message:'El Nombre, Apellido y Correo son obligatorios.'});
    }

    const correo = cliente.Correo.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return res.status(400).json({status:400, message:'El formato del correo electronico no es valido.'});
    }

    const resultado = await validarCorreoExistente(correo);

    if (resultado === -1) {
        return res.status(500).json({status:500, message:'Ocurrio un error inesperado, intentalo mas tarde.'});
    }

    if (resultado === 1) {
        return res.status(400).json({status:400, message:'El correo electronico ya esta registrado.'});
    }

    const sql = 'INSERT INTO clientes (Nombre, Apellido, Correo, Telefono, Direccion) VALUES (?, ?, ?, ?, ?)';

    pool.query(sql, [cliente.Nombre.trim(), cliente.Apellido.trim(), correo, typeof cliente.Telefono === 'string' && cliente.Telefono.trim() ? cliente.Telefono.trim() : null, typeof cliente.Direccion === 'string' && cliente.Direccion.trim() ? cliente.Direccion.trim() : null], (err, results) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error inesperado, intentalo mas tarde.'});
        } else {
            cliente.id = results.insertId;
            return res.status(201).json({status:201, message:'Cliente registrado con exito.', data:cliente});
        }
    });
});

// PUT clientes
router.put('/clientes/:id', authMiddleware, async (req, res) => {
    const cliente = req.body;
    const id = req.params.id;

    if (!validarId(id) || typeof cliente.Nombre !== 'string' || !cliente.Nombre.trim() || typeof cliente.Apellido !== 'string' || !cliente.Apellido.trim() || typeof cliente.Correo !== 'string' || !cliente.Correo.trim()) {
        return res.status(400).json({status:400, message:'El ID, Nombre, Apellido y Correo son obligatorios.'});
    }

    const correo = cliente.Correo.trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
        return res.status(400).json({status:400, message:'El formato del correo electronico no es valido.'});
    }

    const resultado = await validarCorreoExistente(correo, id);

    if (resultado === -1) {
        return res.status(500).json({status:500, message:'Ocurrio un error al validar el correo.'});
    }

    if (resultado === 1) {
        return res.status(400).json({status:400, message:'El correo electronico ya pertenece a otro cliente.'});
    }

    const sql = 'UPDATE clientes SET Nombre = ?, Apellido = ?, Correo = ?, Telefono = ?, Direccion = ? WHERE id = ?';

    pool.query(sql, [cliente.Nombre.trim(), cliente.Apellido.trim(), correo, typeof cliente.Telefono === 'string' && cliente.Telefono.trim() ? cliente.Telefono.trim() : null, typeof cliente.Direccion === 'string' && cliente.Direccion.trim() ? cliente.Direccion.trim() : null, id], (err, results) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error inesperado, intentalo mas tarde.'});
        } else if (results.affectedRows === 0) {
            pool.query('SELECT id FROM clientes WHERE id = ?', [id], (error, filas) => {
                if (error) {
                    return res.status(500).json({status:500, message:'Ocurrio un error al verificar el cliente.'});
                } else if (filas.length === 0) {
                    return res.status(404).json({status:404, message:'Cliente no encontrado.'});
                } else {
                    cliente.id = Number(id);
                    return res.status(200).json({status:200, message:'Los datos del cliente no cambiaron.', data:cliente});
                }
            });
            return;
        } else {
            cliente.id = Number(id);
            return res.status(200).json({status:200, message:'Cliente actualizado con exito.', data:cliente});
        }
    });
});

// DELETE clientes
router.delete('/clientes/:id', authMiddleware, (req, res) => {
    const id = req.params.id;

    if (!validarId(id)) {
        return res.status(400).json({status:400, message:'El ID debe ser valido.'});
    }

    const sql = 'DELETE FROM clientes WHERE id = ?';

    pool.query(sql, [id], (err, results) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error inesperado, verifica que cliente no tenga registros relacionados.'});
        } else if (results.affectedRows === 0) {
            return res.status(404).json({status:404, message:'Cliente no encontrado.'});
        } else {
            return res.status(200).json({status:200, message:'Cliente eliminado con exito.'});
        }
    });
});

// GET historial
router.get('/clientes/:id/historial', authMiddleware, (req, res) => {
    const id = req.params.id;

    if (!validarId(id)) {
        return res.status(400).json({status:400, message:'El ID debe ser valido.'});
    }

    const sqlCliente = 'SELECT id FROM clientes WHERE id = ?';

    pool.query(sqlCliente, [id], (err, cliente) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error en la consulta.'});
        } else if (cliente.length === 0) {
            return res.status(404).json({status:404, message:'Cliente no encontrado.'});
        }

        const sqlConsultas = `SELECT c.id, c.Mensaje, c.fecha_Consulta, v.Marca, v.Modelo, v.Anio FROM consultas c INNER JOIN vehiculos v ON c.id_vehiculo = v.id WHERE c.id_cliente = ? ORDER BY c.fecha_Consulta DESC`;
        const sqlPruebas = `SELECT p.id, p.fecha_solicitud, p.fecha_prueba, p.estado, v.Marca, v.Modelo, v.Anio FROM pruebasmanejo p INNER JOIN vehiculos v ON p.id_vehiculo = v.id WHERE p.id_cliente = ? ORDER BY p.fecha_solicitud DESC`;

        pool.query(sqlConsultas, [id], (error, consultas) => {
            if (error) {
                console.log('Ocurrio un error.');
                return res.status(500).json({status:500, message:'Error en el historial de consultas.'});
            } else {
                pool.query(sqlPruebas, [id], (errores, pruebas) => {
                    if (errores) {
                        console.log('Ocurrio un error.');
                        return res.status(500).json({status:500, message:'Error en el historial de pruebas de manejo.'});
                    } else {
                        return res.status(200).json({status: 200, message: 'Historial obtenido con exito.',data:{consultas:consultas, pruebasManejo:pruebas}});
                    }
                });
            }
        });
    });
});

// POST consultas
router.post('/consultas', authMiddleware, (req, res) => {
    const consulta = req.body;

    if (!validarId(consulta.id_cliente) || !validarId(consulta.id_vehiculo) || typeof consulta.Mensaje !== 'string' || !consulta.Mensaje.trim()) {
        return res.status(400).json({status:400, message:'El cliente, el vehiculo y el mensaje son obligatorios.'});
    }

    const mensaje = consulta.Mensaje.trim();

    if (mensaje.length > 500) {
        return res.status(400).json({status:400, message:'El mensaje no puede tener mas de 500 caracteres.'});
    }

    if (consulta.fecha_Consulta !== undefined && consulta.fecha_Consulta !== null && consulta.fecha_Consulta !== '' && !validarFecha(consulta.fecha_Consulta)) {
        return res.status(400).json({status:400, message:'El formato de la fecha debe ser YYYY-MM-DD y ser una fecha valida.'});
    }

    const sql = 'INSERT INTO consultas (id_cliente, id_vehiculo, Mensaje, fecha_Consulta) VALUES (?, ?, ?, COALESCE(?, CURDATE()))';

    pool.query(sql, [consulta.id_cliente, consulta.id_vehiculo, mensaje, consulta.fecha_Consulta || null], (err, results) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error inesperado, intentalo mas tarde.'});
        } else {
            consulta.id = results.insertId;
            consulta.Mensaje = mensaje;
            return res.status(201).json({status:201, message:'Consulta registrada con exito.', data:consulta});
        }
    });
});

// POST pruebas de manejo
router.post('/pruebasmanejo', authMiddleware, (req, res) => {
    const prueba = req.body;

    if (!validarId(prueba.id_cliente) || !validarId(prueba.id_vehiculo) || !prueba.fecha_prueba) {
        return res.status(400).json({status:400, message:'El cliente, el vehiculo y la fecha son obligatorioss.'});
    }

    if (!validarFecha(prueba.fecha_prueba)) {
        return res.status(400).json({status:400, message:'El formato de la fecha debe ser YYYY-MM-DD y ser una fecha valida.'});
    }

    const sql = 'INSERT INTO pruebasmanejo (id_cliente, id_vehiculo, fecha_solicitud, fecha_prueba, estado) VALUES (?, ?, CURDATE(), ?, ?)';

    pool.query(sql, [prueba.id_cliente, prueba.id_vehiculo, prueba.fecha_prueba, 'Pendiente'], (err, results) => {
        if (err) {
            console.log('Ocurrio un error.');
            return res.status(500).json({status:500, message:'Ocurrio un error inesperado, intentalo mas tarde.'});
        } else {
            prueba.id = results.insertId;
            prueba.estado = 'Pendiente';
            return res.status(201).json({status:201, message:'Prueba de manejo registrada con exito.', data:prueba});
        }
    });
});

module.exports = router;