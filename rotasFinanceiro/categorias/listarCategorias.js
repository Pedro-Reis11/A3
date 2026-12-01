import bd from '../../bd.js';

export default function listarCategorias(req, res, next) {

    const sql = `
        SELECT
            id,
            nome,
            descricao
        FROM categorias
        ORDER BY nome ASC
    `;

    bd.query(sql, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
}