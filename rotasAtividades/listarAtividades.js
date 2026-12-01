import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function listarAtividades(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        SELECT a.*
        FROM roteiro r
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        LEFT JOIN atividades a
            ON a.roteiro_id = r.id
        WHERE r.id = ?
        AND v.usuario_id = ?
        ORDER BY
            a.data_atividade ASC,
            a.ordem ASC,
            a.hora_inicio ASC,
            a.id ASC
    `;

    bd.query(sql, [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensagem: 'Roteiro não encontrado'
                });
            }

            if (resultado[0].id === null) {
                return res.status(200).json([]);
            }

            return res.status(200).json(resultado);
        }
    );
}