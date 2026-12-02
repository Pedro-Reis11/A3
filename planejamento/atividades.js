import { consultar, validarAtividade, falha } from './dados.js';

export function listarAtividades(conexao, viagemId) {
    return consultar(conexao,
        'SELECT * FROM atividades WHERE viagem_id = ? ORDER BY data, horario, id', [viagemId]);
}

export function buscarAtividade(conexao, viagemId, id) {
    return consultar(conexao, 'SELECT * FROM atividades WHERE viagem_id = ? AND id = ?', [viagemId, id])
        .then(([atividade]) => {
            if (!atividade) throw falha(404, 'Atividade não encontrada.');
            return atividade;
        });
}

export function inserirAtividades(conexao, viagem, atividades, origem = 'manual') {
    const linhas = atividades.map(dados => [viagem.id, ...validarAtividade(dados, viagem), origem]);
    return consultar(conexao,
        'INSERT INTO atividades (viagem_id, titulo, data, horario, local, descricao, origem) VALUES ?',
        [linhas]);
}

export function salvarAtividade(conexao, viagem, dados, id) {
    if (!id) {
        return inserirAtividades(conexao, viagem, [dados])
            .then(resultado => buscarAtividade(conexao, viagem.id, resultado.insertId));
    }
    const valores = validarAtividade(dados, viagem);
    return consultar(conexao,
        'UPDATE atividades SET titulo = ?, data = ?, horario = ?, local = ?, descricao = ? WHERE viagem_id = ? AND id = ?',
        [...valores, viagem.id, id])
        .then(() => buscarAtividade(conexao, viagem.id, id));
}
