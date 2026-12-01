import jwt from 'jsonwebtoken';

export default function autenticar(req, res, next) {

    const authorization = req.headers.authorization;

    if (!authorization) {
        return res.status(401).json({
            mensagem: 'Token não informado'
        });
    }

    const partes = authorization.split(' ');

    if (
        partes.length !== 2 ||
        partes[0].toLowerCase() !== 'bearer' ||
        !partes[1]
    ) {
        return res.status(401).json({
            mensagem: 'Formato de token inválido'
        });
    }

    const token = partes[1];

    jwt.verify(
        token,
        process.env.JWT_SECRET,
        { algorithms: ['HS256'] },
        function (erro, dados) {

            if (erro) {
                return res.status(401).json({
                    mensagem: 'Token inválido ou expirado'
                });
            }

            if (
                !dados ||
                !Number.isInteger(dados.id) ||
                dados.id <= 0
            ) {
                return res.status(401).json({
                    mensagem: 'Token inválido'
                });
            }

            req.usuario = {
                id: dados.id
            };

            return next();
        }
    );
}