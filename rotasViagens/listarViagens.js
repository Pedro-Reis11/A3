import bd from '../bd.js';

export default function listarViagens(req, res, next) {

    const usuarioId = req.usuario.id;

    const sql = `
        SELECT
            id,
            destino,
            data_inicio,
            data_fim,
            quantidade_pessoas,
            preferencias,
            status,
            created_at,
            updated_at
        FROM viagens
        WHERE usuario_id = ?
        ORDER BY data_inicio ASC, id ASC
    `;

    bd.query(sql, [usuarioId], function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
}