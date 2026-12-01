import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function removerRoupa(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        DELETE FROM roupa
        WHERE id = ?
        AND usuario_id = ?
    `;

    bd.query(
        sql,
        [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensagem: 'Roupa não encontrada'
                });
            }

            return res.status(204).send();
        }
    );
}