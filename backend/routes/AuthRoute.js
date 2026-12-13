const express = require ('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const pool = require('../config/bd');
require('dotenv').config();

const router = express.Router();

router.post('/login', async (req, res) => {
    const { Correo, Contrasena } = req.body;

    try{
        const [resultados] = await pool.promise().query('SELECT * FROM Usuarios WHERE Correo = ?', [Correo]);
        if (resultados.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Usuario no encontrado', data: null
            });
        }
        const coincide = await bcrypt.compare(
            Contrasena,
            resultados[0].Contrasena
        );
        if (!coincide){
            return res.status(401).json({
                status: 401,
                message: 'Contraseña incorrecta', data: null
            });
        }
        const token = jwt.sign(
            {
                id: resultados[0].id,
                Correo: resultados[0].Correo,
                Rol: resultados[0].Rol
            },
            process.env.SECRET_KEY,
            { expiresIn: '1h'}
        );
        return res.status(200).json({
            status:200,
            message: 'Inicio de sesion exitoso',data: { token }
        });
    } catch (error) {
        return res.status(500).json({
            status: 500,
            message: 'Error al consultar al usuario', data: null
        });
    }
});

router.post('/usuarios', async(req, res) =>{
    const { Nombre, Apellido, Correo, Contrasena, Rol } = req.body;
    try {
        const contrasenaEncriptada = await bcrypt.hash(Contrasena, 10);

        const [resultados] = await pool.promise().query('INSERT INTO Usuarios(Nombre, Apellido, Correo,Contrasena,Rol) VALUES (?,?,?,?,?)',[Nombre, Apellido, Correo, contrasenaEncriptada,Rol]);

        return res.status(201).json({
            status:201,
            message: 'Usuario registrado correctamente', data: {
                id: resultados.insertId,Nombre,Apellido,Correo,Rol
            }
        });
    } catch (error){
        console.error(error);
        return res.status(500).json({
            status:500,
            message: 'Error al registrar el usuario', data: null
        });
    }
});

module.exports = router;