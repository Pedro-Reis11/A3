import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';
import validarDespesa from '../../utils/validarDespesa.js';

export default function atualizarDespesa(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    const body = req.body || {};

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const camposPermitidos = [
        'categoria_id',
        'descricao',
        'valor',
        'data_despesa'
    ];

    if (
        Object.keys(body).some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return res.status(400).json({
            mensagem: 'Campos de atualização inválidos'
        });
    }

    const erroValidacao = validarDespesa(body);

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const {
        categoria_id,
        descricao,
        valor,
        data_despesa
    } = body;

    const sql = `
        UPDATE despesas d
        INNER JOIN orcamentos o
            ON d.orcamento_id = o.id
        INNER JOIN viagens v
            ON o.viagem_id = v.id
        SET
            d.categoria_id = ?,
            d.descricao = ?,
            d.valor = ?,
            d.data_despesa = ?
        WHERE d.id = ?
        AND v.usuario_id = ?
    `;

    const parametros = [
        Number(categoria_id),
        descricao.trim(),
        valor,
        data_despesa,
        Number(id),
        usuarioId
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Despesa não encontrada'
            });
        }

        return res.status(200).json({
            mensagem: 'Despesa atualizada com sucesso'
        });
    });
}