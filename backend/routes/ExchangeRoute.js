
const express = require('express');
const axios = require('axios');
const pool = require('../config/bd');

const router = express.Router();

const apiUrl = 'https://open.er-api.com/v6/latest';

// Validar las monedas que utiliza nuestro proyecto
function monedaValida(moneda) {
    return ['HNL', 'USD', 'EUR'].includes(moneda);
}

// GET - Consultar tasas de cambio
router.get('/tasas/:moneda', async (req, res) => {

    const moneda = req.params.moneda.toUpperCase();

    if (!monedaValida(moneda)) {
        return res.status(400).json({
            status: 400,
            message: 'Moneda no válida',
            data: null
        });
    }

    try {

        const respuesta = await axios.get(
            `${apiUrl}/${moneda}`,
            { timeout: 10000 }
        );

        const datos = respuesta.data;

        if (datos.result !== 'success' || !datos.rates) {
            return res.status(502).json({
                status: 502,
                message: 'No se pudieron obtener las tasas de cambio',
                data: null
            });
        }

        return res.status(200).json({
            status: 200,
            message: 'Tasas de cambio consultadas correctamente',
            data: {
                monedaBase: moneda,
                tasas: datos.rates
            }
        });

    } catch (error) {

        console.error('Error al consultar tasas:', error.message);

        return res.status(502).json({
            status: 502,
            message: 'Error al consultar la API externa',
            data: null
        });

    }

});


// GET - Convertir una cantidad entre monedas
router.get('/convertir', async (req, res) => {

    const precio = Number(req.query.precio);

    const origen = String(req.query.origen || '').toUpperCase();

    const destino = String(req.query.destino || '').toUpperCase();

    if (
        req.query.precio === undefined ||
        !Number.isFinite(precio) ||
        precio < 0 ||
        !monedaValida(origen) ||
        !monedaValida(destino)
    ) {
        return res.status(400).json({
            status: 400,
            message: 'Parámetros de conversión inválidos',
            data: null
        });
    }

    try {

        const respuesta = await axios.get(
            `${apiUrl}/${origen}`,
            { timeout: 10000 }
        );

        const datos = respuesta.data;

        if (
            datos.result !== 'success' ||
            !Number.isFinite(datos.rates?.[destino])
        ) {
            return res.status(502).json({
                status: 502,
                message: 'No se pudo obtener la tasa de cambio',
                data: null
            });
        }

        const tasaCambio = datos.rates[destino];

        const precioConvertido = Number(
            (precio * tasaCambio).toFixed(2)
        );

        return res.status(200).json({
            status: 200,
            message: 'Conversión realizada correctamente',
            data: {
                precioOriginal: precio,
                origen: origen,
                destino: destino,
                tasaCambio: tasaCambio,
                precioConvertido: precioConvertido
            }
        });

    } catch (error) {

        console.error('Error al convertir:', error.message);

        return res.status(502).json({
            status: 502,
            message: 'Error al consultar la API externa',
            data: null
        });

    }

});


// GET - Convertir el precio de un vehículo registrado en MySQL
router.get('/vehiculo/:id/convertir', (req, res) => {

    const id = Number(req.params.id);

    const destino = String(
        req.query.destino || ''
    ).toUpperCase();

    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !monedaValida(destino)
    ) {
        return res.status(400).json({
            status: 400,
            message: 'Parámetros inválidos',
            data: null
        });
    }

    const sql = `
        SELECT id, Marca, Modelo, Precio
        FROM vehiculos
        WHERE id = ?
    `;

    pool.query(sql, [id], async (error, resultados) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar el vehículo',
                data: null
            });
        }

        if (resultados.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Vehículo no encontrado',
                data: null
            });
        }

        const vehiculo = resultados[0];

        const precioOriginal = Number(vehiculo.Precio);

        try {

            const respuesta = await axios.get(
                `${apiUrl}/HNL`,
                { timeout: 10000 }
            );

            const datos = respuesta.data;

            if (
                datos.result !== 'success' ||
                !Number.isFinite(datos.rates?.[destino])
            ) {
                return res.status(502).json({
                    status: 502,
                    message: 'No se pudo obtener la tasa de cambio',
                    data: null
                });
            }

            const tasaCambio = datos.rates[destino];

            const precioConvertido = Number(
                (precioOriginal * tasaCambio).toFixed(2)
            );

            return res.status(200).json({
                status: 200,
                message: 'Precio convertido correctamente',
                data: {
                    id: vehiculo.id,
                    Marca: vehiculo.Marca,
                    Modelo: vehiculo.Modelo,
                    precioOriginal: precioOriginal,
                    origen: 'HNL',
                    destino: destino,
                    tasaCambio: tasaCambio,
                    precioConvertido: precioConvertido
                }
            });

        } catch (error) {

            console.error(
                'Error al convertir precio del vehículo:',
                error.message
            );

            return res.status(502).json({
                status: 502,
                message: 'Error al consultar la API externa',
                data: null
            });

        }

    });

});

module.exports = router;
