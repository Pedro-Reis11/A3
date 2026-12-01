import bd from '../bd.js';
import validarId from '../utils/validarId.js';
import validarAtividade from '../utils/validarAtividade.js';

export default function atualizarAtividade(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const camposPermitidos = [
        'titulo',
        'descricao',
        'local',
        'data_atividade',
        'hora_inicio',
        'hora_fim',
        'ordem',
        'custo_estimado',
        'status'
    ];

    const body = req.body || {};

    const camposRecebidos = Object.keys(body);

    if (
        camposRecebidos.length === 0 ||
        camposRecebidos.some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return res.status(400).json({
            mensagem: 'Campos de atualização inválidos'
        });
    }

    const sqlBusca = `
        SELECT
            a.*,
            DATE_FORMAT(
                a.data_atividade, '%Y-%m-%d'
            ) AS data_atividade
        FROM atividades a
        INNER JOIN roteiro r
            ON a.roteiro_id = r.id
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        WHERE a.id = ?
        AND v.usuario_id = ?
    `;

    bd.query(sqlBusca, [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensagem: 'Atividade não encontrada'
                });
            }

            const atividade = resultado[0];

            if (atividade.custo_estimado !== null) {
                atividade.custo_estimado =
                    Number(atividade.custo_estimado);
            }

            const dadosAtualizados = {
                ...atividade,
                ...body
            };

            const erroValidacao =
                validarAtividade(dadosAtualizados);

            if (erroValidacao) {
                return res.status(400).json({
                    mensagem: erroValidacao
                });
            }

            const sqlUpdate = `
                UPDATE atividades a
                INNER JOIN roteiro r
                    ON a.roteiro_id = r.id
                INNER JOIN viagens v
                    ON r.viagem_id = v.id
                SET
                    a.titulo = ?,
                    a.descricao = ?,
                    a.local = ?,
                    a.data_atividade = ?,
                    a.hora_inicio = ?,
                    a.hora_fim = ?,
                    a.ordem = ?,
                    a.custo_estimado = ?,
                    a.status = ?,
                    a.personalizada = TRUE
                WHERE a.id = ?
                AND v.usuario_id = ?
                AND ? BETWEEN v.data_inicio AND v.data_fim
            `;

            const parametros = [
                dadosAtualizados.titulo.trim(),
                dadosAtualizados.descricao,
                dadosAtualizados.local.trim(),
                dadosAtualizados.data_atividade,
                dadosAtualizados.hora_inicio,
                dadosAtualizados.hora_fim,
                dadosAtualizados.ordem,
                dadosAtualizados.custo_estimado,
                dadosAtualizados.status,
                Number(id),
                usuarioId,
                dadosAtualizados.data_atividade
            ];

            bd.query(sqlUpdate, parametros,
                function (erro, resultado) {

                    if (erro) {
                        return next(erro);
                    }

                    if (resultado.affectedRows === 0) {
                        return res.status(409).json({
                            mensagem: 'Atividade indisponível ou data fora do período da viagem'
                        });
                    }

                    return res.status(200).json({
                        mensagem: 'Atividade atualizada com sucesso'
                    });
                }
            );
        }
    );
}