import bd from '../bd.js';

import gerarRoteiroIA from './geradorRoteiroIA.js';

import validarRoteiroIA
    from '../utils/validarRoteiroIA.js';

function criarErro(status, mensagem) {

    const erro = new Error(mensagem);

    erro.status = status;

    return erro;
}

function buscarViagem(viagemId, usuarioId, callback) {

    const sql = `
        SELECT
            v.id,
            v.usuario_id,
            v.destino,
            DATE_FORMAT(
                v.data_inicio, '%Y-%m-%d'
            ) AS data_inicio,
            DATE_FORMAT(
                v.data_fim, '%Y-%m-%d'
            ) AS data_fim,
            v.quantidade_pessoas,
            v.preferencias,
            v.status,
            r.id AS roteiro_id
        FROM viagens v
        LEFT JOIN roteiro r
            ON r.viagem_id = v.id
        WHERE v.id = ?
        AND v.usuario_id = ?
    `;

    bd.query(
        sql,
        [viagemId, usuarioId],
        function (erro, resultado) {

            if (erro) {
                return callback(erro);
            }

            if (resultado.length === 0) {
                return callback(
                    criarErro(404, 'Viagem não encontrada')
                );
            }

            const viagem = resultado[0];

            if (viagem.roteiro_id !== null) {
                return callback(
                    criarErro(409, 'A viagem já possui roteiro')
                );
            }

            if (viagem.status !== 'PLANEJADA') {
                return callback(
                    criarErro(409, 'Viagem indisponível para geração')
                );
            }

            return callback(null, viagem);
        }
    );
}

function persistirRoteiro(
    viagem,
    resultadoIA,
    callback
) {

    const { modelo, roteiro } = resultadoIA;

    bd.getConnection(function (erro, conexao) {

        if (erro) {
            return callback(erro);
        }

        function cancelar(erro) {

            conexao.rollback(function () {

                conexao.release();

                return callback(erro);
            });
        }

        conexao.beginTransaction(function (erro) {

            if (erro) {

                conexao.release();

                return callback(erro);
            }

            const sqlBloqueio = `
                SELECT
                    id,
                    destino,
                    DATE_FORMAT(
                        data_inicio, '%Y-%m-%d'
                    ) AS data_inicio,
                    DATE_FORMAT(
                        data_fim, '%Y-%m-%d'
                    ) AS data_fim,
                    quantidade_pessoas,
                    preferencias,
                    status
                FROM viagens
                WHERE id = ?
                AND usuario_id = ?
                FOR UPDATE
            `;

            conexao.query(
                sqlBloqueio,
                [viagem.id, viagem.usuario_id],
                function (erro, resultado) {

                    if (erro) {
                        return cancelar(erro);
                    }

                    if (resultado.length === 0) {
                        return cancelar(
                            criarErro(404, 'Viagem não encontrada')
                        );
                    }

                    const atual = resultado[0];

                    if (
                        atual.status !== 'PLANEJADA' ||
                        atual.destino !== viagem.destino ||
                        atual.data_inicio !== viagem.data_inicio ||
                        atual.data_fim !== viagem.data_fim ||
                        atual.quantidade_pessoas !==
                        viagem.quantidade_pessoas ||
                        JSON.stringify(atual.preferencias) !==
                        JSON.stringify(viagem.preferencias)
                    ) {
                        return cancelar(
                            criarErro(
                                409,
                                'A viagem foi alterada durante a geração'
                            )
                        );
                    }

                    const sqlRoteiro = `
                        INSERT INTO roteiro (
                            viagem_id,
                            titulo,
                            descricao,
                            modelo_ia
                        )
                        VALUES (?, ?, ?, ?)
                    `;

                    conexao.query(
                        sqlRoteiro,
                        [
                            viagem.id,
                            roteiro.titulo.trim(),
                            roteiro.descricao,
                            modelo
                        ],
                        function (erro, resultado) {

                            if (erro) {
                                return cancelar(erro);
                            }

                            const roteiroId = resultado.insertId;

                            inserirAtividades(
                                conexao,
                                roteiroId,
                                roteiro.atividades,
                                function (erro) {

                                    if (erro) {
                                        return cancelar(erro);
                                    }

                                    atualizarStatusViagem(
                                        conexao,
                                        viagem.id,
                                        function (erro) {

                                            if (erro) {
                                                return cancelar(erro);
                                            }

                                            conexao.commit(function (erro) {

                                                if (erro) {
                                                    return cancelar(erro);
                                                }

                                                conexao.release();

                                                return callback(null, {
                                                    id: roteiroId,
                                                    viagem_id: viagem.id,
                                                    titulo: roteiro.titulo,
                                                    modelo_ia: modelo,
                                                    quantidade_atividades:
                                                        roteiro.atividades.length
                                                });
                                            });
                                        }
                                    );
                                }
                            );
                        }
                    );
                }
            );
        });
    });
}

function inserirAtividades(
    conexao,
    roteiroId,
    atividades,
    callback
) {

    const valores = atividades.map(function (atividade) {

        return [
            roteiroId,
            atividade.titulo.trim(),
            atividade.descricao,
            atividade.local.trim(),
            atividade.data_atividade,
            atividade.hora_inicio,
            atividade.hora_fim,
            atividade.ordem,
            atividade.custo_estimado,
            'IA'
        ];
    });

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
        VALUES ?
    `;

    conexao.query(sql, [valores], function (erro) {

        if (erro) {
            return callback(erro);
        }

        return callback(null);
    });
}

function atualizarStatusViagem(
    conexao,
    viagemId,
    callback
) {

    const sql = `
        UPDATE viagens
        SET status = 'ROTEIRO_GERADO'
        WHERE id = ?
        AND status = 'PLANEJADA'
    `;

    conexao.query(
        sql,
        [viagemId],
        function (erro, resultado) {

            if (erro) {
                return callback(erro);
            }

            if (resultado.affectedRows !== 1) {
                return callback(
                    criarErro(409, 'Status da viagem inválido')
                );
            }

            return callback(null);
        }
    );
}

export default function gerarRoteiro(
    viagemId,
    usuarioId,
    callback
) {

    buscarViagem(
        viagemId,
        usuarioId,
        function (erro, viagem) {

            if (erro) {
                return callback(erro);
            }

            gerarRoteiroIA(
                viagem,
                function (erro, resultadoIA) {

                    if (erro) {
                        return callback(erro);
                    }

                    if (
                        !resultadoIA ||
                        typeof resultadoIA.modelo !== 'string' ||
                        !resultadoIA.modelo.trim() ||
                        resultadoIA.modelo.length > 100
                    ) {
                        return callback(
                            criarErro(502, 'Modelo de IA inválido')
                        );
                    }

                    const erroValidacao = validarRoteiroIA(
                        resultadoIA.roteiro,
                        viagem
                    );

                    if (erroValidacao) {
                        return callback(
                            criarErro(502, erroValidacao)
                        );
                    }

                    return persistirRoteiro(
                        viagem,
                        resultadoIA,
                        callback
                    );
                }
            );
        }
    );
}