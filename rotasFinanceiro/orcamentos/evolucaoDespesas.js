import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function evolucaoDespesas(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        WITH orcamento_autorizado AS (

            SELECT
                o.id,
                o.moeda,
                o.valor_planejado

            FROM orcamentos o

            INNER JOIN viagens v
                ON o.viagem_id = v.id

            WHERE o.id = ?
            AND v.usuario_id = ?
        ),

        gastos_diarios AS (

            SELECT
                d.data_despesa,
                SUM(d.valor) AS total_dia

            FROM despesas d

            INNER JOIN orcamento_autorizado o
                ON d.orcamento_id = o.id

            GROUP BY d.data_despesa
        )

        SELECT
            o.id AS orcamento_id,
            o.moeda,
            o.valor_planejado,

            DATE_FORMAT(
                g.data_despesa,
                '%Y-%m-%d'
            ) AS data,

            g.total_dia,

            SUM(g.total_dia) OVER (
                ORDER BY g.data_despesa
                ROWS BETWEEN
                    UNBOUNDED PRECEDING
                    AND CURRENT ROW
            ) AS total_acumulado

        FROM orcamento_autorizado o

        LEFT JOIN gastos_diarios g
            ON 1 = 1

        ORDER BY g.data_despesa ASC
    `;

    bd.query(
        sql,
        [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensagem: 'Orçamento não encontrado'
                });
            }

            const orcamento = resultado[0];

            const evolucao = resultado
                .filter(function (item) {
                    return item.data !== null;
                })
                .map(function (item) {

                    return {
                        data: item.data,
                        total_dia: item.total_dia,
                        total_acumulado:
                            item.total_acumulado
                    };
                });

            return res.status(200).json({
                orcamento_id: orcamento.orcamento_id,
                moeda: orcamento.moeda,
                valor_planejado:
                    orcamento.valor_planejado,
                evolucao
            });
        }
    );
}