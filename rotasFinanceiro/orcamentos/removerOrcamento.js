import bd from '../../bd.js';

export default function removerOrcamento(req, res, next) {
    const { id } = req.params;

    const sql = 'DELETE FROM orcamentos WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
         if (erro) {
                return next(erro);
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