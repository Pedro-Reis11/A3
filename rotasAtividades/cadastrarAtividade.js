import bd from '../bd.js';
import validarId from '../utils/validarId.js';
import validarAtividade from '../utils/validarAtividade.js';

export default function cadastrarAtividade(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const {
        titulo,
        descricao = null,
        local,
        data_atividade,
        hora_inicio = null,
        hora_fim = null,
        ordem = 0,
        custo_estimado = null
    } = req.body || {};

    const erroValidacao = validarAtividade({
        titulo,
        descricao,
        local,
        data_atividade,
        hora_inicio,
        hora_fim,
        ordem,
        custo_estimado,
        status: 'PENDENTE'
    });

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const sql = `
        INSERT INTO atividades (
            roteiro_id,
            titulo,
            descricao,
            local,
            data_atividade,
            hora_inicio,
            hora_fim,
            ordem,
            custo_estimado,
            origem
        )
        SELECT
            r.id, ?, ?, ?, ?, ?, ?, ?, ?, 'USUARIO'
        FROM roteiro r
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        WHERE r.id = ?
        AND v.usuario_id = ?
        AND ? BETWEEN v.data_inicio AND v.data_fim
    `;

    const parametros = [
        titulo.trim(),
        descricao,
        local.trim(),
        data_atividade,
        hora_inicio,
        hora_fim,
        ordem,
        custo_estimado,
        Number(id),
        usuarioId,
        data_atividade
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {

            const sqlBusca = `
                SELECT r.id
                FROM roteiro r
                INNER JOIN viagens v
                    ON r.viagem_id = v.id
                WHERE r.id = ?
                AND v.usuario_id = ?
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
                            mensagem: 'Roteiro não encontrado'
                        });
                    }

                    return res.status(400).json({
                        mensagem: 'Atividade fora do período da viagem'
                    });
                }
            );
        }

        return res.status(201).json({
            mensagem: 'Atividade cadastrada com sucesso',
            atividade: {
                id: resultado.insertId,
                roteiro_id: Number(id),
                titulo: titulo.trim(),
                origem: 'USUARIO',
                personalizada: false,
                status: 'PENDENTE'
            }
        });
    });
}