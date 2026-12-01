import bd from '../../bd.js';

export default function removerCategoria(req, res, next) {
    const { id } = req.params;

    const sql = 'DELETE FROM categorias WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Categoria não encontrada'
            });
        }

        res.json({
            mensagem: 'Categoria removida com sucesso'
        });
    });
}