
import bd from '../bd.js';
import bcrypt from 'bcrypt';

export default function cadastrarUsuario(req, res, next) {

    const { nome, email, senha } = req.body || {};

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

    if (
        typeof senha !== 'string' ||
        senha.length < 8 ||
        Buffer.byteLength(senha, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensagem: 'Senha inválida'
        });
    }

    const nomeFormatado = nome.trim();
    const emailFormatado = email.trim().toLowerCase();

    bcrypt.hash(senha, 12, function (erro, hash) {

        if (erro) {
            return next(erro);
        }

        const sql = `
            INSERT INTO usuarios (nome, email, senha_hash)
            VALUES (?, ?, ?)
        `;

        bd.query(
            sql,
            [nomeFormatado, emailFormatado, hash],
            function (erro, resultado) {

                if (erro) {
                    return next(erro);
                }

                return res.status(201).json({
                    mensagem: 'Usuário cadastrado com sucesso',
                    usuario: {
                        id: resultado.insertId,
                        nome: nomeFormatado,
                        email: emailFormatado
                    }
                });
            }
        );
    });
}
