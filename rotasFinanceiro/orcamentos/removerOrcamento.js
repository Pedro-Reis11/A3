import bd from '../../bd.js';

export default function removerOrcamento(req, res) {
    const { id } = req.params;

    const sql = 'DELETE FROM orcamentos WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
        if (erro) {
            if (erro.code === 'ER_ROW_IS_REFERENCED_2') {
                return res.status(409).json({
                    erro: 'O orçamento possui despesas vinculadas'
                });
            }

            return res.status(500).json({
                erro: 'Erro ao remover orçamento'
            });
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Orçamento não encontrado'
            });
        }

        res.json({
            mensagem: 'Orçamento removido com sucesso'
        });
    });
}