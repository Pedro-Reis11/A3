import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function buscarCategoriaPorId(req, res, next) {

    const { id } = req.params;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        SELECT
            id,
            nome,
            descricao
        FROM categorias
        WHERE id = ?
    `;

    bd.query(sql, [Number(id)], function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.length === 0) {
            return res.status(404).json({
                mensagem: 'Categoria não encontrada'
            });
        }

        return res.status(200).json(resultado[0]);
    });
}