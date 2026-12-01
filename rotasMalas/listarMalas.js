import bd from '../bd.js';

export default function listarMalas(req, res, next) {

    const usuarioId = req.usuario.id;

    const sql = `
        SELECT
            m.id,
            m.viagem_id,
            m.titulo,
            m.descricao,
            m.modelo_ia,
            m.gerado_em,
            m.updated_at,

            v.destino,
            v.data_inicio,
            v.data_fim,

            COUNT(i.id) AS quantidade_itens,

            COALESCE(
                SUM(i.quantidade), 0
            ) AS quantidade_total,

            COALESCE(
                SUM(i.quantidade_guardada), 0
            ) AS quantidade_guardada,

            COALESCE(
                ROUND(
                    SUM(i.quantidade_guardada) /
                    NULLIF(SUM(i.quantidade), 0) * 100,
                    2
                ),
                0
            ) AS percentual_preparacao

        FROM malas m

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        LEFT JOIN itens_mala i
            ON i.mala_id = m.id

        WHERE v.usuario_id = ?

        GROUP BY
            m.id,
            m.viagem_id,
            m.titulo,
            m.descricao,
            m.modelo_ia,
            m.gerado_em,
            m.updated_at,
            v.destino,
            v.data_inicio,
            v.data_fim

        ORDER BY
            v.data_inicio ASC,
            m.id ASC
    `;

    bd.query(sql, [usuarioId], function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
}