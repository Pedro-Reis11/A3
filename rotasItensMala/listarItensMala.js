import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function listarItensMala(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID da mala inválido'
        });
    }

    const sql = `
        SELECT i.*

        FROM malas m

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        LEFT JOIN itens_mala i
            ON i.mala_id = m.id

        WHERE m.id = ?
        AND v.usuario_id = ?

        ORDER BY
            i.categoria ASC,
            i.nome ASC,
            i.id ASC
    `;

    bd.query(
        sql,
        [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensagem: 'Mala não encontrada'
                });
            }

            if (resultado[0].id === null) {
                return res.status(200).json([]);
            }

            return res.status(200).json(resultado);
        }
    );
}