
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
            message: 'Moneda no valida',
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
            message: 'Tasas consultadas correctamente',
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

    // Validar los parametros recibidos
    if (
        req.query.precio == null ||
        req.query.precio === '' ||
        !Number.isFinite(precio) ||
        precio < 0 ||
        !monedaValida(origen) ||
        !monedaValida(destino)
    ) {
        return res.status(400).json({
            status: 400,
            message: 'Parametros de conversion invalidos',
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
            !datos.rates ||
            !Number.isFinite(datos.rates[destino]) ||
            datos.rates[destino] <= 0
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

        if (!Number.isFinite(precioConvertido)) {
            return res.status(400).json({
                status: 400,
                message: 'Resultado de conversion invalido',
                data: null
            });
        }

        return res.status(200).json({
            status: 200,
            message: 'Conversion realizada correctamente',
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


// GET - Convertir el precio de un vehiculo almacenado en MySQL
router.get('/vehiculo/:id/convertir', (req, res) => {

    const id = Number(req.params.id);
    const destino = String(req.query.destino || '').toUpperCase();

    // Validar el ID del vehiculo y la moneda
    if (
        !Number.isInteger(id) ||
        id <= 0 ||
        !monedaValida(destino)
    ) {
        return res.status(400).json({
            status: 400,
            message: 'Parametros invalidos',
            data: null
        });
    }

    // Buscar el vehiculo en MySQL
    const sql = `
        SELECT id, Marca, Modelo, Precio
        FROM vehiculos
        WHERE id = ?
    `;

    pool.query(sql, [id], async (error, resultados) => {

        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar el vehiculo',
                data: null
            });
        }

        if (resultados.length === 0) {
            return res.status(404).json({
                status: 404,
                message: 'Vehiculo no encontrado',
                data: null
            });
        }

        const vehiculo = resultados[0];
        const precioOriginal = Number(vehiculo.Precio);

        // Validar el precio del vehiculo
        if (
            vehiculo.Precio == null ||
            vehiculo.Precio === '' ||
            !Number.isFinite(precioOriginal) ||
            precioOriginal < 0
        ) {
            return res.status(400).json({
                status: 400,
                message: 'El precio del vehiculo no es valido',
                data: null
            });
        }

        // El precio almacenado se considera en HNL
        try {

            const respuesta = await axios.get(
                `${apiUrl}/HNL`,
                { timeout: 10000 }
            );

            const datos = respuesta.data;

            if (
                datos.result !== 'success' ||
                !datos.rates ||
                !Number.isFinite(datos.rates[destino]) ||
                datos.rates[destino] <= 0
            ) {
                return res.status(502).json({
                    status: 502,
                    message: 'No se pudo obtener la tasa de cambio',
                    data: null
                });
            }

            const tasaCambio = datos.rates[destino];

            // Calcular precio convertido
            const precioConvertido = Number(
                (precioOriginal * tasaCambio).toFixed(2)
            );

            if (!Number.isFinite(precioConvertido)) {
                return res.status(400).json({
                    status: 400,
                    message: 'El precio convertido no es valido',
                    data: null
                });
            }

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
                'Error al convertir precio del vehiculo:',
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
