import bd from '../bd.js';
import { buscarViagem, falha, transacao, validarAtividade, validarMala } from './dados.js';
import { inserirAtividades, listarAtividades } from './atividades.js';
import { inserirMala } from './malas.js';
import { gerarJson } from './gemini.js';

const promptRoteiro = 'Crie um roteiro em português para a viagem. Retorne um objeto JSON com titulo, descricao e atividades. '
    + 'Atividades é uma lista de 1 a 30 objetos com titulo (até 120 caracteres), data (AAAA-MM-DD dentro da viagem), '
    + 'horario (HH:MM), local (até 160), descricao (até 1000) e custo_estimado. '
    + 'Inclua custo_estimado em todas as atividades como número em reais, com até duas casas decimais. '
    + 'Use 0 somente para atividades gratuitas. Quando o preço exato for incerto, estime um valor aproximado '
    + 'compatível com o tipo de atividade e o destino. Exemplo: "custo_estimado": 35.50. '
    + 'Considere o orçamento, use apenas datas dentro do período e não prometa preços ou disponibilidade. '
    + 'Titulo do roteiro até 255 caracteres.';

const promptMala = 'Monte uma mala para a viagem e as atividades. Retorne um objeto JSON com nome (até 100 caracteres) '
    + 'e itens (lista não vazia de objetos com roupa_id e quantidade inteira de 1 a 20). '
    + 'Use somente IDs fornecidos pelo guarda-roupa e inclua cada ID uma única vez. '
    + 'Considere clima descrito, estilo, ocasião e duração.';

export function buscarRoteiro(conexao, viagemId, callback) {
    conexao.query(`
        SELECT r.*, g.modelo, g.gerado_em FROM roteiros_gerados g
        INNER JOIN roteiro r ON r.id = g.roteiro_id WHERE g.viagem_id = ?
    `, [viagemId], (erro, [roteiro] = []) => callback(erro, roteiro ?? null));
}

function contextoMudou(anterior, atual) {
    return ['destino', 'data_inicio', 'data_fim', 'orcamento', 'descricao']
        .some(campo => anterior[campo] !== atual[campo]);
}

function salvarRoteiro(conexao, viagem, dados, modelo, callback) {
    const duracao = Math.round((Date.parse(viagem.data_fim) - Date.parse(viagem.data_inicio)) / 86400000) + 1;
    conexao.query(`
        INSERT INTO roteiro (titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco)
        VALUES (?, ?, ?, ?, ?, ?, NULLIF(?, 0))
    `, [dados.titulo.trim(), dados.descricao, viagem.destino, viagem.data_inicio, viagem.data_fim, duracao, viagem.orcamento],
    (erro, resultado) => {
        if (erro) return callback(erro);
        conexao.query('INSERT INTO roteiros_gerados (viagem_id, roteiro_id, modelo) VALUES (?, ?, ?)',
            [viagem.id, resultado.insertId, modelo], erro => {
                if (erro) return callback(erro);
                inserirAtividades(conexao, viagem, dados.atividades, 'ia', erro => {
                    if (erro) return callback(erro);
                    buscarRoteiro(conexao, viagem.id, callback);
                });
            });
    });
}

export function gerarRoteiro(viagem, callback) {
    function validar(dados) {
        if (typeof dados?.titulo !== 'string' || !dados.titulo.trim() || dados.titulo.length > 255
            || typeof dados.descricao !== 'string' || dados.descricao.length > 4000
            || !Array.isArray(dados.atividades) || dados.atividades.length < 1 || dados.atividades.length > 30) {
            throw falha(400, 'Estrutura de roteiro inválida.');
        }
        dados.atividades.forEach(atividade => {
            if (typeof atividade?.custo_estimado !== 'number') {
                throw falha(400, 'Cada atividade do roteiro precisa de um custo estimado em reais.');
            }
            validarAtividade(atividade, viagem);
        });
    }

    buscarRoteiro(bd, viagem.id, (erro, roteiro) => {
        if (erro) return callback(erro);
        if (roteiro) return callback(falha(409, 'O roteiro já foi gerado. Personalize as atividades da viagem.'));

        gerarJson(promptRoteiro, viagem, validar, (erro, { dados, modelo } = {}) => {
            if (erro) return callback(erro);
            transacao((conexao, concluir) => {
                buscarViagem(conexao, viagem.id, true, (erro, atual) => {
                    if (erro) return concluir(erro);
                    if (contextoMudou(viagem, atual)) {
                        return concluir(falha(409, 'A viagem mudou durante a geração. Tente novamente.'));
                    }
                    buscarRoteiro(conexao, viagem.id, (erro, existente) => {
                        if (erro) return concluir(erro);
                        if (existente) return concluir(falha(409, 'O roteiro já foi gerado.'));
                        salvarRoteiro(conexao, viagem, dados, modelo, concluir);
                    });
                });
            }, callback);
        });
    });
}

export function gerarMala(viagem, callback) {
    listarAtividades(bd, viagem.id, (erro, atividades) => {
        if (erro) return callback(erro);
        bd.query('SELECT id, nome, estilo, cor, ocasiao, clima FROM roupa ORDER BY id', (erro, roupas) => {
            if (erro) return callback(erro);
            if (!roupas.length) return callback(falha(422, 'Cadastre roupas no guarda-roupa antes de gerar a mala.'));

            const ids = new Set(roupas.map(roupa => roupa.id));
            function validar(dados) {
                const { itens } = validarMala(dados);
                if (!itens.length || itens.some(item => !ids.has(item.roupa_id))) {
                    throw falha(400, 'A mala deve usar roupas cadastradas.');
                }
            }

            gerarJson(promptMala, { viagem, atividades, roupas }, validar, (erro, { dados, modelo } = {}) => {
                if (erro) return callback(erro);
                transacao((conexao, concluir) => {
                    buscarViagem(conexao, viagem.id, true, (erro, atual) => {
                        if (erro) return concluir(erro);
                        if (contextoMudou(viagem, atual)) {
                            return concluir(falha(409, 'A viagem mudou durante a geração. Tente novamente.'));
                        }
                        inserirMala(conexao, atual, dados, modelo, concluir);
                    });
                }, callback);
            });
        });
    });
}
