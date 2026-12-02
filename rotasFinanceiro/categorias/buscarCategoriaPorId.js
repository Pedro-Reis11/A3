import bd from '../../bd.js';

export default function buscarCategoriaPorId(req, res, next) {
    const { id } = req.params;

    const sql = 'SELECT * FROM categorias WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        if (resultado.length === 0) {
            return res.status(404).json({
                mensagem: 'Categoria não encontrada'
            });
        }

        res.json(resultado[0]);
    });
}