import bd from '../../bd.js';

export default function listarDespesas(req, res, next) {
    const sql = `
        SELECT
            d.*,
            c.nome AS categoria
        FROM despesas d
        INNER JOIN categorias c
            ON d.categoria_id = c.id
        ORDER BY d.data_despesa DESC
    `;

    bd.query(sql, (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        res.json(resultado);
    });
}