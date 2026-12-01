import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';
import validarDespesa from '../../utils/validarDespesa.js';

export default function cadastrarDespesa(req, res, next) {

    const usuarioId = req.usuario.id;

    const {
        orcamento_id,
        categoria_id,
        descricao,
        valor,
        data_despesa
    } = req.body || {};

    if (!validarId(orcamento_id)) {
        return res.status(400).json({
            mensagem: 'ID do orçamento inválido'
        });
    }

    const erroValidacao = validarDespesa({
        categoria_id,
        descricao,
        valor,
        data_despesa
    });

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const sql = `
        INSERT INTO despesas (
            orcamento_id,
            categoria_id,
            descricao,
            valor,
            data_despesa
        )
        SELECT
            o.id,
            ?,
            ?,
            ?,
            ?
        FROM orcamentos o
        INNER JOIN viagens v
            ON o.viagem_id = v.id
        WHERE o.id = ?
        AND v.usuario_id = ?
    `;

    const parametros = [
        Number(categoria_id),
        descricao.trim(),
        valor,
        data_despesa,
        Number(orcamento_id),
        usuarioId
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Orçamento não encontrado'
            });
        }

        return res.status(201).json({
            mensagem: 'Despesa cadastrada com sucesso',
            despesa: {
                id: resultado.insertId,
                orcamento_id: Number(orcamento_id),
                categoria_id: Number(categoria_id),
                descricao: descricao.trim(),
                valor,
                data_despesa
            }
        });
    });
}