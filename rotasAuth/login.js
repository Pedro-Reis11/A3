
import bd from '../bd.js';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export default function login(req, res, next) {

    const { email, senha } = req.body || {};

    if (
        typeof email !== 'string' ||
        !email.trim() ||
        typeof senha !== 'string' ||
        !senha ||
        Buffer.byteLength(senha, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensagem: 'Credenciais inválidas'
        });
    }

    const emailFormatado = email.trim().toLowerCase();

    const sql = `
        SELECT id, nome, email, senha_hash
        FROM usuarios
        WHERE email = ?
    `;

    bd.query(sql, [emailFormatado], function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.length === 0) {
            return res.status(401).json({
                mensagem: 'Email ou senha incorretos'
            });
        }

        const usuario = resultado[0];

        bcrypt.compare(
            senha,
            usuario.senha_hash,
            function (erro, senhaCorreta) {

                if (erro) {
                    return next(erro);
                }

                if (!senhaCorreta) {
                    return res.status(401).json({
                        mensagem: 'Email ou senha incorretos'
                    });
                }

                jwt.sign(
                    { id: usuario.id },
                    process.env.JWT_SECRET,
                    {
                        algorithm: 'HS256',
                        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
                    },
                    function (erro, token) {

                        if (erro) {
                            return next(erro);
                        }

                        return res.status(200).json({
                            mensagem: 'Login realizado com sucesso',
                            token: token,
                            usuario: {
                                id: usuario.id,
                                nome: usuario.nome,
                                email: usuario.email
                            }
                        });
                    }
                );
            }
        );
    });
}
