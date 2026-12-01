import bd from '../../bd.js';

export default function removerDespesa(req, res, next) {
    const { id } = req.params;

    const sql = 'DELETE FROM despesas WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Despesa não encontrada'
            });
        }

        res.json({
            mensagem: 'Despesa removida com sucesso'
        });
    });
}