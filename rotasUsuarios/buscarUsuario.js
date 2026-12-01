import bd from '../bd.js';

export default function buscarUsuario(req, res, next) {

    const id = req.usuario.id;

    const sql = `
        SELECT id, nome, email, created_at
        FROM usuarios
        WHERE id = ?
    `;

    bd.query(sql, [id], function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.length === 0) {
            return res.status(404).json({
                mensagem: 'Usuário não encontrado'
            });
        }

        return res.status(200).json(resultado[0]);
    });
}