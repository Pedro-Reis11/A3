import { banco, buscarViagem, consultar, falha, transacao, validarAtividade, validarMala } from './dados.js';
import { inserirAtividades, listarAtividades } from './atividades.js';
import { salvarMala } from './malas.js';
import { gerarJson } from './gemini.js';

const promptRoteiro = 'Crie um roteiro em português para a viagem. Retorne um objeto JSON com titulo, descricao e atividades. '
    + 'Atividades é uma lista de 1 a 30 objetos com titulo (até 120 caracteres), data (AAAA-MM-DD dentro da viagem), '
    + 'horario (HH:MM), local (até 160) e descricao (até 1000). Use apenas datas dentro do período. '
    + 'Considere o orçamento e não prometa preços ou disponibilidade. Titulo do roteiro até 255 caracteres.';

const promptMala = 'Monte uma mala para a viagem e as atividades. Retorne um objeto JSON com nome (até 100 caracteres) '
    + 'e itens (lista não vazia de objetos com roupa_id e quantidade inteira de 1 a 20). '
    + 'Use somente IDs fornecidos pelo guarda-roupa e inclua cada ID uma única vez. '
    + 'Considere clima descrito, estilo, ocasião e duração.';

export function buscarRoteiro(conexao, viagemId) {
    return consultar(conexao, `
        SELECT r.*, g.modelo, g.gerado_em FROM roteiros_gerados g
        INNER JOIN roteiro r ON r.id = g.roteiro_id WHERE g.viagem_id = ?
    `, [viagemId]).then(([roteiro]) => roteiro ?? null);
}

function mesmoContexto(anterior, atual) {
    for (const campo of ['destino', 'data_inicio', 'data_fim', 'orcamento', 'descricao']) {
        if (anterior[campo] !== atual[campo]) throw falha(409, 'A viagem mudou durante a geração. Tente novamente.');
    }
}

export function gerarRoteiro(viagem) {
    return buscarRoteiro(banco, viagem.id).then(roteiro => {
        if (roteiro) throw falha(409, 'O roteiro já foi gerado. Personalize as atividades da viagem.');
        return gerarJson(promptRoteiro, viagem, dados => {
            if (typeof dados?.titulo !== 'string' || !dados.titulo.trim() || dados.titulo.length > 255
                || typeof dados.descricao !== 'string' || dados.descricao.length > 4000
                || !Array.isArray(dados.atividades) || dados.atividades.length < 1 || dados.atividades.length > 30) {
                throw falha(400, 'Estrutura de roteiro inválida.');
            }
            dados.atividades.forEach(atividade => validarAtividade(atividade, viagem));
        });
    }).then(({ dados, modelo }) => transacao(conexao =>
        buscarViagem(conexao, viagem.id, true).then(atual => {
            mesmoContexto(viagem, atual);
            return buscarRoteiro(conexao, viagem.id);
        }).then(existente => {
            if (existente) throw falha(409, 'O roteiro já foi gerado.');
            const duracao = Math.round((Date.parse(viagem.data_fim) - Date.parse(viagem.data_inicio)) / 86400000) + 1;
            return consultar(conexao, `
                INSERT INTO roteiro (titulo, descricao, local, data_inicio, data_fim, duracao_dias)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [dados.titulo.trim(), dados.descricao, viagem.destino, viagem.data_inicio, viagem.data_fim, duracao]);
        }).then(resultado => consultar(conexao,
            'INSERT INTO roteiros_gerados (viagem_id, roteiro_id, modelo) VALUES (?, ?, ?)',
            [viagem.id, resultado.insertId, modelo]
        )).then(() => inserirAtividades(conexao, viagem, dados.atividades, 'ia'))
            .then(() => buscarRoteiro(conexao, viagem.id))
    ));
}

export function gerarMala(viagem) {
    return Promise.all([
        listarAtividades(banco, viagem.id),
        consultar(banco, 'SELECT id, nome, estilo, cor, ocasiao, clima FROM roupa ORDER BY id')
    ]).then(([atividades, roupas]) => {
        if (!roupas.length) throw falha(422, 'Cadastre roupas no guarda-roupa antes de gerar a mala.');
        const ids = new Set(roupas.map(roupa => roupa.id));
        return gerarJson(promptMala, { viagem, atividades, roupas }, dados => {
            const { itens } = validarMala(dados);
            if (!itens.length || itens.some(item => !ids.has(item.roupa_id))) {
                throw falha(400, 'A mala deve usar roupas cadastradas.');
            }
        });
    }).then(({ dados, modelo }) => transacao(conexao =>
        buscarViagem(conexao, viagem.id, true).then(atual => {
            mesmoContexto(viagem, atual);
            return salvarMala(conexao, atual, dados, null, modelo);
        })
    ));
}
