import bd from '../bd.js';

export default function atualizarUsuario(req, res, next) {

    const id = req.usuario.id;
    const { nome, email } = req.body || {};

    if (
        typeof nome !== 'string' ||
        !nome.trim() ||
        nome.trim().length > 100
    ) {
        return res.status(400).json({
            mensagem: 'Nome inválido'
        });
    }

    if (
        typeof email !== 'string' ||
        email.trim().length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
    ) {
        return res.status(400).json({
            mensagem: 'Email inválido'
        });
    }

    const nomeFormatado = nome.trim();
    const emailFormatado = email.trim().toLowerCase();

    const sql = `
        UPDATE usuarios
        SET nome = ?, email = ?
        WHERE id = ?
    `;

    bd.query(
        sql,
        [nomeFormatado, emailFormatado, id],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensagem: 'Usuário não encontrado'
                });
            }

            return res.status(200).json({
                mensagem: 'Usuário atualizado com sucesso',
                usuario: {
                    id: id,
                    nome: nomeFormatado,
                    email: emailFormatado
                }
            });
        }
    );
}