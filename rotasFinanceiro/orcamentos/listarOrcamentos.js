import bd from '../../bd.js';

export default function listarOrcamentos(req, res, next) {

    const usuarioId = req.usuario.id;

    const sql = `
        SELECT
            o.id,
            o.viagem_id,
            o.valor_planejado,
            o.moeda,
            o.created_at,
            o.updated_at,
            v.destino
        FROM orcamentos o
        INNER JOIN viagens v
            ON o.viagem_id = v.id
        WHERE v.usuario_id = ?
        ORDER BY o.id DESC
    `;

    bd.query(sql, [usuarioId], function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
}