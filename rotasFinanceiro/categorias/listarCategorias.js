import bd from '../../bd.js';

export default function listarCategorias(req, res, next) {
    const sql = 'SELECT * FROM categorias ORDER BY nome';

    bd.query(sql, (erro, resultado) => {
        if (erro) {
            return next(erro);
        }

        res.json(resultado);
    });
}