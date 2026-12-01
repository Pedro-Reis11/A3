import bd from '../../bd.js';

export default function buscarOrcamentoPorId(req, res, next) {
    const { id } = req.params;

    const sql = 'SELECT * FROM orcamentos WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        if (resultado.length === 0) {
            return res.status(404).json({
                mensagem: 'Orçamento não encontrado'
            });
        }

        res.json(resultado[0]);
    });
}