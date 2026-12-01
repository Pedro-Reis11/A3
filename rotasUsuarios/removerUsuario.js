import bd from '../bd.js';
import bcrypt from 'bcrypt';

export default function removerUsuario(req, res, next) {

    const id = req.usuario.id;
    const { senha } = req.body || {};

    if (
        typeof senha !== 'string' ||
        !senha ||
        Buffer.byteLength(senha, 'utf8') > 72
    ) {
        return res.status(400).json({
            mensagem: 'Informe uma senha válida'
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
            senha,
            hashAtual,
            function (erro, senhaCorreta) {

                if (erro) {
                    return next(erro);
                }

                if (!senhaCorreta) {
                    return res.status(403).json({
                        mensagem: 'Senha incorreta'
                    });
                }

                const sqlDelete = `
                    DELETE FROM usuarios
                    WHERE id = ?
                    AND senha_hash = ?
                `;

                bd.query(
                    sqlDelete,
                    [id, hashAtual],
                    function (erro, resultado) {

                        if (erro) {
                            return next(erro);
                        }

                        if (resultado.affectedRows === 0) {
                            return res.status(409).json({
                                mensagem: 'Não foi possível excluir a conta'
                            });
                        }

                        return res.status(204).send();
                    }
                );
            }
        );
    });
}