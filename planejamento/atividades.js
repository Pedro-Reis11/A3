import { validarAtividade, falha } from './dados.js';

export function listarAtividades(conexao, viagemId, callback) {
    conexao.query('SELECT * FROM atividades WHERE viagem_id = ? ORDER BY data, horario, id', [viagemId], callback);
}

export function buscarAtividade(conexao, viagemId, id, callback) {
    conexao.query('SELECT * FROM atividades WHERE viagem_id = ? AND id = ?', [viagemId, id],
        (erro, [atividade] = []) => {
            if (erro) return callback(erro);
            if (!atividade) return callback(falha(404, 'Atividade não encontrada.'));
            callback(null, atividade);
        });
}

export function inserirAtividades(conexao, viagem, atividades, origem, callback) {
    let linhas;
    try {
        linhas = atividades.map(dados => [viagem.id, ...validarAtividade(dados, viagem), origem]);
    } catch (erro) {
        return callback(erro);
    }
    conexao.query(
        'INSERT INTO atividades (viagem_id, titulo, data, horario, local, descricao, origem) VALUES ?',
        [linhas], callback);
}

export function atualizarAtividade(conexao, viagem, dados, id, callback) {
    let valores;
    try {
        valores = validarAtividade(dados, viagem);
    } catch (erro) {
        return callback(erro);
    }
    conexao.query(
        'UPDATE atividades SET titulo = ?, data = ?, horario = ?, local = ?, descricao = ? WHERE viagem_id = ? AND id = ?',
        [...valores, viagem.id, id], erro => {
            if (erro) return callback(erro);
            buscarAtividade(conexao, viagem.id, id, callback);
        });
}
