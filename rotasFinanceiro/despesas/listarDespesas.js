import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function listarDespesas(req, res, next) {

    const usuarioId = req.usuario.id;

    const {
        orcamento_id,
        categoria_id
    } = req.query;

    let sql = `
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
        WHERE v.usuario_id = ?
    `;

    const parametros = [usuarioId];

    if (orcamento_id !== undefined) {

        if (!validarId(orcamento_id)) {
            return res.status(400).json({
                mensagem: 'ID do orçamento inválido'
            });
        }

        sql += ' AND d.orcamento_id = ?';

        parametros.push(Number(orcamento_id));
    }

    if (categoria_id !== undefined) {

        if (!validarId(categoria_id)) {
            return res.status(400).json({
                mensagem: 'ID da categoria inválido'
            });
        }

        sql += ' AND d.categoria_id = ?';

        parametros.push(Number(categoria_id));
    }

    sql += `
        ORDER BY
            d.data_despesa DESC,
            d.id DESC
    `;

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
}