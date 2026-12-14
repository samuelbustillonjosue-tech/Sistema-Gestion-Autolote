const express = require('express');
const cors = require('cors');

const app = express();

const pool = require('./config/bd');
const AuthRoute = require('./routes/AuthRoute');
const ClientesRoute = require('./routes/ClientesRoute');
const VehiculoRoute = require('./routes/VehiculoRoute');
const verificarToken = require('./middleware/AuthMiddleware');
const SaleRoute = require('./routes/SaleRoute');
const ExchangeRoute = require('./routes/ExchangeRoute');

app.use(express.json());
app.use(cors());
app.options('/api/login', cors());
app.use('/api/', AuthRoute);
app.use('/api/ventas', SaleRoute);
app.use('/api/monedas', ExchangeRoute);

app.use('/api/', ClientesRoute);
app.use('/api/', VehiculoRoute);



pool.getConnection((error, Connection) => {
    if (error) {
        console.log('Error al conectar con MYSQL:', error);
    } else {
        console.log('Conexion exitosa con MySql');
        Connection.release();
    }
});


app.get('/usuarios',verificarToken,(req, res) => {
    pool.query('SELECT id, Nombre, Apellido, Correo, Rol FROM Usuarios', (error, resultados) => {
        if (error) {
            return res.status(500).json({
                status: 500,
                message: 'Error al consultar los usuarios', data: null
            });
        } else {
            return res.status(200).json({
                status: 200,
                message: 'Usuarios consultados correctamente', data: resultados
            });
        }
    });
});

    app.listen(3000,() => {
        console.log('Servidor ejecutandose en el puerto 3000');
    });