import bd from '../../bd.js';

export default function atualizarDespesa(req, res, next) {
    const { id } = req.params;

    const {
        categoria_id,
        descricao,
        valor,
        data_despesa
    } = req.body;

    if (
        !categoria_id ||
        typeof descricao !== 'string' ||
        !descricao.trim() ||
        !(Number(valor) > 0) ||
        !data_despesa
    ) {
        return res.status(400).json({
            erro: 'Dados inválidos'
        });
    }

    const sql = `
        UPDATE despesas
        SET categoria_id = ?,
            descricao = ?,
            valor = ?,
            data_despesa = ?
        WHERE id = ?
    `;

    bd.query(sql, [
        categoria_id,
        descricao,
        valor,
        data_despesa,
        id
    ], (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Despesa não encontrada'
            });
        }

        res.json({
            mensagem: 'Despesa atualizada com sucesso'
        });
    });
}