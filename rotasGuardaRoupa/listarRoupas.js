import bd from '../bd.js';

export default function listarRoupas(req, res, next) {
    bd.query('SELECT * FROM roupa', (erro, resultado) => {
        if (erro) {
    return next(erro);
}
        res.json(resultado);
    });
}