import bd from '../../bd.js';

export default function resumoOrcamento(req, res) {
    const { id } = req.params;

    const sql = `
        SELECT
            o.id,
            o.roteiro_id,
            o.moeda,
            o.valor_planejado,
            COALESCE(SUM(d.valor), 0) AS total_gasto,
            o.valor_planejado - COALESCE(SUM(d.valor), 0)
                AS saldo_disponivel,
            ROUND(
                COALESCE(SUM(d.valor), 0) /
                o.valor_planejado * 100, 2
            ) AS percentual_utilizado
        FROM orcamentos o
        LEFT JOIN despesas d
            ON o.id = d.orcamento_id
        WHERE o.id = ?
        GROUP BY
            o.id,
            o.roteiro_id,
            o.moeda,
            o.valor_planejado
    `;

    bd.query(sql, [id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({
                erro: 'Erro ao calcular orçamento'
            });
        }

        if (resultado.length === 0) {
            return res.status(404).json({
                mensagem: 'Orçamento não encontrado'
            });
        }

        res.json(resultado[0]);
    });
}