import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';
import validarValorMonetario
    from '../../utils/validarValorMonetario.js';

export default function atualizarOrcamento(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    const body = req.body || {};

    const { valor_planejado } = body;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    if (
        Object.keys(body).some(
            campo => campo !== 'valor_planejado'
        )
    ) {
        return res.status(400).json({
            mensagem: 'Somente o valor planejado pode ser alterado'
        });
    }

    if (!validarValorMonetario(valor_planejado)) {
        return res.status(400).json({
            mensagem: 'Valor planejado inválido'
        });
    }

    const sql = `
        UPDATE orcamentos o
        INNER JOIN viagens v
            ON o.viagem_id = v.id
        SET o.valor_planejado = ?
        WHERE o.id = ?
        AND v.usuario_id = ?
    `;

    const parametros = [
        valor_planejado,
        Number(id),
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

        return res.status(200).json({
            mensagem: 'Orçamento atualizado com sucesso'
        });
    });
}