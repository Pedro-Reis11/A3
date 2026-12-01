import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function resumoOrcamento(req, res, next) {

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
            o.viagem_id,
            v.destino,
            o.moeda,
            o.valor_planejado,

            COALESCE(SUM(d.valor), 0) AS total_gasto,

            o.valor_planejado -
                COALESCE(SUM(d.valor), 0)
                AS saldo_disponivel,

            COUNT(d.id) AS quantidade_despesas,

            ROUND(
                COALESCE(SUM(d.valor), 0)
                / o.valor_planejado * 100,
                2
            ) AS percentual_utilizado,

            CASE
                WHEN COALESCE(SUM(d.valor), 0)
                    > o.valor_planejado
                    THEN 'ULTRAPASSADO'

                WHEN COALESCE(SUM(d.valor), 0)
                    = o.valor_planejado
                    THEN 'ESGOTADO'

                WHEN COALESCE(SUM(d.valor), 0)
                    >= o.valor_planejado * 0.8
                    THEN 'ATENCAO'

                ELSE 'DENTRO_DO_LIMITE'
            END AS situacao

        FROM orcamentos o

        INNER JOIN viagens v
            ON o.viagem_id = v.id

        LEFT JOIN despesas d
            ON d.orcamento_id = o.id

        WHERE o.id = ?
        AND v.usuario_id = ?

        GROUP BY
            o.id,
            o.viagem_id,
            v.destino,
            o.moeda,
            o.valor_planejado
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

            return res.status(200).json(resultado[0]);
        }
    );
}