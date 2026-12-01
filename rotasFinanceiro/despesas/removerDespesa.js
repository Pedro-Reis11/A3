import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';

export default function removerDespesa(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        DELETE d
        FROM despesas d
        INNER JOIN orcamentos o
            ON d.orcamento_id = o.id
        INNER JOIN viagens v
            ON o.viagem_id = v.id
        WHERE d.id = ?
        AND v.usuario_id = ?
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
                    mensagem: 'Despesa não encontrada'
                });
            }

            return res.status(204).send();
        }
    );
}