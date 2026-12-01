import bd from '../bd.js';

import gerarMalaIA from './geradorMalaIA.js';

import validarMalaIA from '../utils/validarMalaIA.js';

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

            m.id AS mala_id

        FROM viagens v

        LEFT JOIN malas m
            ON m.viagem_id = v.id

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

            if (viagem.status === 'CANCELADA') {
                return callback(
                    criarErro(409, 'Viagem cancelada')
                );
            }

            if (viagem.mala_id !== null) {
                return callback(
                    criarErro(409, 'A viagem já possui uma mala')
                );
            }

            return callback(null, viagem);
        }
    );
}

function buscarRoupas(usuarioId, callback) {

    const sql = `
        SELECT
            id,
            nome,
            estilo,
            cor,
            ocasiao,
            clima

        FROM roupa

        WHERE usuario_id = ?

        ORDER BY id ASC
    `;

    bd.query(
        sql,
        [usuarioId],
        function (erro, resultado) {

            if (erro) {
                return callback(erro);
            }

            return callback(null, resultado);
        }
    );
}

function buscarAtividades(
    viagemId,
    usuarioId,
    callback
) {

    const sql = `
        SELECT
            a.id,
            a.titulo,
            a.descricao,
            a.local,

            DATE_FORMAT(
                a.data_atividade, '%Y-%m-%d'
            ) AS data_atividade,

            a.hora_inicio,
            a.hora_fim,
            a.status

        FROM atividades a

        INNER JOIN roteiro r
            ON a.roteiro_id = r.id

        INNER JOIN viagens v
            ON r.viagem_id = v.id

        WHERE v.id = ?
        AND v.usuario_id = ?
        AND a.status = 'PENDENTE'

        ORDER BY
            a.data_atividade ASC,
            a.ordem ASC,
            a.id ASC
    `;

    bd.query(
        sql,
        [viagemId, usuarioId],
        function (erro, resultado) {

            if (erro) {
                return callback(erro);
            }

            return callback(null, resultado);
        }
    );
}

function inserirItens(
    conexao,
    malaId,
    itens,
    roupasAtuais,
    callback
) {

    const roupasPorId = new Map(
        roupasAtuais.map(function (roupa) {

            return [roupa.id, roupa.nome];
        })
    );

    const valores = itens.map(function (item) {

        const nome = item.roupa_id === null
            ? item.nome.trim()
            : roupasPorId.get(item.roupa_id);

        return [
            malaId,
            item.roupa_id,
            nome,
            item.categoria.trim(),
            item.quantidade,
            0,
            item.justificativa,
            'IA',
            false
        ];
    });

    const sql = `
        INSERT INTO itens_mala (
            mala_id,
            roupa_id,
            nome,
            categoria,
            quantidade,
            quantidade_guardada,
            justificativa,
            origem,
            personalizada
        )
        VALUES ?
    `;

    conexao.query(
        sql,
        [valores],
        callback
    );
}

function persistirMala(
    contexto,
    resultadoIA,
    callback
) {

    const { viagem } = contexto;
    const { modelo, mala } = resultadoIA;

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

            const sqlViagem = `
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
                sqlViagem,
                [viagem.id, viagem.usuario_id],
                function (erro, resultado) {

                    if (erro) {
                        return cancelar(erro);
                    }

                    if (resultado.length === 0) {
                        return cancelar(
                            criarErro(
                                404,
                                'Viagem não encontrada'
                            )
                        );
                    }

                    const viagemAtual = resultado[0];

                    if (
                        viagemAtual.status === 'CANCELADA' ||
                        viagemAtual.destino !== viagem.destino ||
                        viagemAtual.data_inicio !== viagem.data_inicio ||
                        viagemAtual.data_fim !== viagem.data_fim ||
                        viagemAtual.quantidade_pessoas !==
                        viagem.quantidade_pessoas ||
                        JSON.stringify(viagemAtual.preferencias) !==
                        JSON.stringify(viagem.preferencias)
                    ) {
                        return cancelar(
                            criarErro(
                                409,
                                'A viagem foi alterada durante a geração'
                            )
                        );
                    }

                    verificarMalaExistente(
                        conexao,
                        viagem.id,
                        function (erro) {

                            if (erro) {
                                return cancelar(erro);
                            }

                            verificarRoupas(
                                conexao,
                                viagem.usuario_id,
                                mala.itens,
                                function (erro, roupasAtuais) {

                                    if (erro) {
                                        return cancelar(erro);
                                    }

                                    const sqlMala = `
                                        INSERT INTO malas (
                                            viagem_id,
                                            titulo,
                                            descricao,
                                            modelo_ia
                                        )
                                        VALUES (?, ?, ?, ?)
                                    `;

                                    conexao.query(
                                        sqlMala,
                                        [
                                            viagem.id,
                                            mala.titulo.trim(),
                                            mala.descricao,
                                            modelo
                                        ],
                                        function (erro, resultado) {

                                            if (erro) {
                                                return cancelar(erro);
                                            }

                                            const malaId =
                                                resultado.insertId;

                                            inserirItens(
                                                conexao,
                                                malaId,
                                                mala.itens,
                                                roupasAtuais,
                                                function (erro) {

                                                    if (erro) {
                                                        return cancelar(erro);
                                                    }

                                                    conexao.commit(
                                                        function (erro) {

                                                            if (erro) {
                                                                return cancelar(erro);
                                                            }

                                                            conexao.release();

                                                            return callback(null, {
                                                                id: malaId,
                                                                viagem_id: viagem.id,
                                                                titulo: mala.titulo.trim(),
                                                                modelo_ia: modelo,
                                                                quantidade_itens:
                                                                    mala.itens.length
                                                            });
                                                        }
                                                    );
                                                }
                                            );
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

function verificarMalaExistente(
    conexao,
    viagemId,
    callback
) {

    const sql = `
        SELECT id
        FROM malas
        WHERE viagem_id = ?
        FOR UPDATE
    `;

    conexao.query(
        sql,
        [viagemId],
        function (erro, resultado) {

            if (erro) {
                return callback(erro);
            }

            if (resultado.length > 0) {
                return callback(
                    criarErro(
                        409,
                        'A viagem já possui uma mala'
                    )
                );
            }

            return callback(null);
        }
    );
}

function verificarRoupas(
    conexao,
    usuarioId,
    itens,
    callback
) {

    const ids = itens
        .filter(item => item.roupa_id !== null)
        .map(item => item.roupa_id);

    if (ids.length === 0) {
        return callback(null, []);
    }

    const sql = `
        SELECT
            id,
            nome

        FROM roupa

        WHERE usuario_id = ?
        AND id IN (?)

        ORDER BY id ASC

        FOR UPDATE
    `;

    conexao.query(
        sql,
        [usuarioId, ids],
        function (erro, resultado) {

            if (erro) {
                return callback(erro);
            }

            if (resultado.length !== ids.length) {

                return callback(
                    criarErro(
                        409,
                        'O guarda-roupa foi alterado durante a geração'
                    )
                );
            }

            return callback(null, resultado);
        }
    );
}

export default function gerarMala(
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

            buscarRoupas(
                usuarioId,
                function (erro, roupas) {

                    if (erro) {
                        return callback(erro);
                    }

                    buscarAtividades(
                        viagemId,
                        usuarioId,
                        function (erro, atividades) {

                            if (erro) {
                                return callback(erro);
                            }

                            const contexto = {
                                viagem,
                                roupas,
                                atividades
                            };

                            gerarMalaIA(
                                contexto,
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
                                            criarErro(
                                                502,
                                                'Resposta inválida do gerador'
                                            )
                                        );
                                    }

                                    const erroValidacao = validarMalaIA(
                                        resultadoIA.mala,
                                        roupas
                                    );

                                    if (erroValidacao) {
                                        return callback(
                                            criarErro(
                                                502,
                                                erroValidacao
                                            )
                                        );
                                    }

                                    return persistirMala(
                                        contexto,
                                        resultadoIA,
                                        callback
                                    );
                                }
                            );
                        }
                    );
                }
            );
        }
    );
}