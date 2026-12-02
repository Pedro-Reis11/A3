import { validarMala, falha } from './dados.js';

export function listarMalas(conexao, viagemId, id, callback) {
    const filtro = id === null ? '' : ' AND m.id = ?';
    conexao.query(`
        SELECT m.*, i.roupa_id, i.quantidade, r.nome AS roupa_nome
        FROM malas m LEFT JOIN mala_itens i ON i.mala_id = m.id
        LEFT JOIN roupa r ON r.id = i.roupa_id
        WHERE m.viagem_id = ?${filtro} ORDER BY m.id, i.roupa_id
    `, id === null ? [viagemId] : [viagemId, id], (erro, linhas) => {
        if (erro) return callback(erro);
        const malas = new Map();
        for (const { roupa_id, quantidade, roupa_nome, ...mala } of linhas) {
            if (!malas.has(mala.id)) malas.set(mala.id, { ...mala, itens: [] });
            if (roupa_id !== null) malas.get(mala.id).itens.push({ roupa_id, quantidade, roupa_nome });
        }
        callback(null, [...malas.values()]);
    });
}

export function buscarMala(conexao, viagemId, id, callback) {
    listarMalas(conexao, viagemId, id, (erro, [mala] = []) => {
        if (erro) return callback(erro);
        if (!mala) return callback(falha(404, 'Mala não encontrada.'));
        callback(null, mala);
    });
}

function salvarItens(conexao, viagemId, malaId, itens, callback) {
    if (!itens.length) return buscarMala(conexao, viagemId, malaId, callback);
    const linhas = itens.map(item => [malaId, item.roupa_id, item.quantidade]);
    conexao.query('INSERT INTO mala_itens (mala_id, roupa_id, quantidade) VALUES ?', [linhas], erro => {
        if (erro) return callback(erro);
        buscarMala(conexao, viagemId, malaId, callback);
    });
}

export function inserirMala(conexao, viagem, dados, modelo, callback) {
    let mala;
    try {
        mala = validarMala(dados);
    } catch (erro) {
        return callback(erro);
    }
    conexao.query('INSERT INTO malas (viagem_id, nome, modelo) VALUES (?, ?, ?)',
        [viagem.id, mala.nome, modelo], (erro, resultado) => {
            if (erro) return callback(erro);
            salvarItens(conexao, viagem.id, resultado.insertId, mala.itens, callback);
        });
}

export function atualizarMala(conexao, viagem, dados, id, callback) {
    let mala;
    try {
        mala = validarMala(dados);
    } catch (erro) {
        return callback(erro);
    }
    conexao.query('UPDATE malas SET nome = ? WHERE viagem_id = ? AND id = ?',
        [mala.nome, viagem.id, id], (erro, resultado) => {
            if (erro) return callback(erro);
            if (!resultado.affectedRows) return callback(falha(404, 'Mala não encontrada.'));
            conexao.query('DELETE FROM mala_itens WHERE mala_id = ?', [id], erro => {
                if (erro) return callback(erro);
                salvarItens(conexao, viagem.id, id, mala.itens, callback);
            });
        });
}
