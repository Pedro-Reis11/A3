import bd from '../bd.js';
import validarId from '../utils/validarId.js';
import validarViagem from '../utils/validarViagem.js';

export default function atualizarViagem(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    const {
        destino,
        data_inicio,
        data_fim,
        quantidade_pessoas,
        preferencias = null
    } = req.body || {};

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const erroValidacao = validarViagem({
        destino,
        data_inicio,
        data_fim,
        quantidade_pessoas,
        preferencias
    }, false);

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const sql = `
        UPDATE viagens
        SET
            destino = ?,
            data_inicio = ?,
            data_fim = ?,
            quantidade_pessoas = ?,
            preferencias = ?
        WHERE id = ?
        AND usuario_id = ?
        AND status = 'PLANEJADA'
        AND NOT EXISTS (
            SELECT 1
            FROM roteiro
            WHERE roteiro.viagem_id = viagens.id
        )
        AND NOT EXISTS (
            SELECT 1
            FROM malas
            WHERE malas.viagem_id = viagens.id
        )
    `;

    const parametros = [
        destino.trim(),
        data_inicio,
        data_fim,
        quantidade_pessoas,
        preferencias === null
            ? null
            : JSON.stringify(preferencias),
        Number(id),
        usuarioId
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {

            const sqlBusca = `
                SELECT id
                FROM viagens
                WHERE id = ?
                AND usuario_id = ?
            `;

            return bd.query(
                sqlBusca,
                [Number(id), usuarioId],
                function (erro, registros) {

                    if (erro) {
                        return next(erro);
                    }

                    if (registros.length === 0) {
                        return res.status(404).json({
                            mensagem: 'Viagem não encontrada'
                        });
                    }

                    return res.status(409).json({
                        mensagem: 'A viagem não pode ser atualizada no estado atual'
                    });
                }
            );
        }

        return res.status(200).json({
            mensagem: 'Viagem atualizada com sucesso'
        });
    });
}