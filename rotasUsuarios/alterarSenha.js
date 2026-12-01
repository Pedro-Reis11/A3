import bd from '../bd.js';
import bcrypt from 'bcrypt';

export default function alterarSenha(req, res, next) {

    const id = req.usuario.id;
    const { senhaAtual, novaSenha } = req.body || {};

    if (
        typeof senhaAtual !== 'string' ||
        !senhaAtual ||
        Buffer.byteLength(senhaAtual, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensagem: 'Senha atual inválida'
        });
    }

    if (
        typeof novaSenha !== 'string' ||
        novaSenha.length < 8 ||
        Buffer.byteLength(novaSenha, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensagem: 'Nova senha inválida'
        });
    }

    if (senhaAtual === novaSenha) {
        return res.status(400).json({
            mensagem: 'A nova senha deve ser diferente da atual'
        });
    }

    const sql = `
        SELECT senha_hash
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

        const hashAtual = resultado[0].senha_hash;

        bcrypt.compare(
            senhaAtual,
            hashAtual,
            function (erro, senhaCorreta) {

                if (erro) {
                    return next(erro);
                }

                if (!senhaCorreta) {
                    return res.status(403).json({
                        mensagem: 'Senha atual incorreta'
                    });
                }

                bcrypt.hash(
                    novaSenha,
                    12,
                    function (erro, novoHash) {

                        if (erro) {
                            return next(erro);
                        }

                        const sqlUpdate = `
                            UPDATE usuarios
                            SET senha_hash = ?
                            WHERE id = ?
                            AND senha_hash = ?
                        `;

                        bd.query(
                            sqlUpdate,
                            [novoHash, id, hashAtual],
                            function (erro, resultado) {

                                if (erro) {
                                    return next(erro);
                                }

                                if (resultado.affectedRows === 0) {
                                    return res.status(409).json({
                                        mensagem: 'Não foi possível alterar a senha. Tente novamente.'
                                    });
                                }

                                return res.status(200).json({
                                    mensagem: 'Senha alterada com sucesso'
                                });
                            }
                        );
                    }
                );
            }
        );
    });
}