    const jwt = require('jsonwebtoken');
    require('dotenv').config();

    function verificarToken(req, res, next) {

    const authHeader = req.headers['authorization'];
    console.log('Authorization recibido:', authHeader);
    if(!authHeader){
        return res.status(401).json({
            status: 401,
            message: 'Token no proporcionado',data: null
        });
    }

    if (!authHeader.startsWith('Bearer '))
        {
        return res.status(401).json({
            status: 401,
            message: 'Token no valido',data: null
        });
    }

    const token = authHeader.split(' ')[1];




    jwt.verify(token, process.env.SECRET_KEY, (error, decodificado) => {
        if (error) {
            return res.status(401).json({
                status: 401,
                message: 'Token no valido', data: null
            });
        }

        req.usuario = decodificado;
        next();
    });
}

module.exports = verificarToken;