import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function gastosPorCategoria(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        SELECT
            o.id AS orcamento_id,
            o.moeda,
            c.id AS categoria_id,
            c.nome AS categoria,

            COUNT(d.id) AS quantidade_despesas,

            COALESCE(SUM(d.valor), 0)
                AS total_gasto

        FROM orcamentos o

        INNER JOIN viagens v
            ON o.viagem_id = v.id

        CROSS JOIN categorias c

        LEFT JOIN despesas d
            ON d.orcamento_id = o.id
            AND d.categoria_id = c.id

        WHERE o.id = ?
        AND v.usuario_id = ?

        GROUP BY
            o.id,
            o.moeda,
            c.id,
            c.nome

        ORDER BY
            total_gasto DESC,
            c.nome ASC
    `;

    bd.query(
        sql,
        [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.length === 0) {

                const sqlBusca = `
                    SELECT o.id, o.moeda
                    FROM orcamentos o
                    INNER JOIN viagens v
                        ON o.viagem_id = v.id
                    WHERE o.id = ?
                    AND v.usuario_id = ?
                `;

                return bd.query(
                    sqlBusca,
                    [Number(id), usuarioId],
                    function (erro, orcamentos) {

                        if (erro) {
                            return next(erro);
                        }

                        if (orcamentos.length === 0) {
                            return res.status(404).json({
                                mensagem: 'Orçamento não encontrado'
                            });
                        }

                        return res.status(200).json({
                            orcamento_id: Number(id),
                            moeda: orcamentos[0].moeda,
                            categorias: []
                        });
                    }
                );
            }

            return res.status(200).json({
                orcamento_id: Number(id),
                moeda: resultado[0].moeda,

                categorias: resultado.map(function (item) {

                    return {
                        categoria_id: item.categoria_id,
                        categoria: item.categoria,
                        quantidade_despesas:
                            item.quantidade_despesas,
                        total_gasto: item.total_gasto
                    };
                })
            });
        }
    );
}