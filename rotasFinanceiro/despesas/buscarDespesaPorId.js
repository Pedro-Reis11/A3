import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function buscarDespesaPorId(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        SELECT
            d.id,
            d.orcamento_id,
            d.categoria_id,
            c.nome AS categoria,
            d.descricao,
            d.valor,
            o.moeda,
            DATE_FORMAT(
                d.data_despesa, '%Y-%m-%d'
            ) AS data_despesa,
            v.destino,
            d.created_at,
            d.updated_at
        FROM despesas d
        INNER JOIN categorias c
            ON d.categoria_id = c.id
        INNER JOIN orcamentos o
            ON d.orcamento_id = o.id
        INNER JOIN viagens v
            ON o.viagem_id = v.id
        WHERE d.id = ?
        AND v.usuario_id = ?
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
                    mensagem: 'Despesa não encontrada'
                });
            }

            return res.status(200).json(resultado[0]);
        }
    );
}