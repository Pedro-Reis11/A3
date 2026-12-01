import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function removerAtividade(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        DELETE a
        FROM atividades a
        INNER JOIN roteiro r
            ON a.roteiro_id = r.id
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        WHERE a.id = ?
        AND v.usuario_id = ?
    `;

    bd.query(sql, [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensagem: 'Atividade não encontrada'
                });
            }

            return res.status(204).send();
        }
    );
}