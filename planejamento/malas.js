import { consultar, validarMala, falha } from './dados.js';

export function listarMalas(conexao, viagemId, id = null) {
    const filtro = id === null ? '' : ' AND m.id = ?';
    return consultar(conexao, `
        SELECT m.*, i.roupa_id, i.quantidade, r.nome AS roupa_nome
        FROM malas m LEFT JOIN mala_itens i ON i.mala_id = m.id
        LEFT JOIN roupa r ON r.id = i.roupa_id
        WHERE m.viagem_id = ?${filtro} ORDER BY m.id, i.roupa_id
    `, id === null ? [viagemId] : [viagemId, id]).then(linhas => {
        const malas = new Map();
        for (const { roupa_id, quantidade, roupa_nome, ...mala } of linhas) {
            if (!malas.has(mala.id)) malas.set(mala.id, { ...mala, itens: [] });
            if (roupa_id !== null) malas.get(mala.id).itens.push({ roupa_id, quantidade, roupa_nome });
        }
        return [...malas.values()];
    });
}

export function buscarMala(conexao, viagemId, id) {
    return listarMalas(conexao, viagemId, id).then(([mala]) => {
        if (!mala) throw falha(404, 'Mala não encontrada.');
        return mala;
    });
}

export function salvarMala(conexao, viagem, dados, id = null, modelo = null) {
    const { nome, itens } = validarMala(dados);
    const registro = id === null
        ? consultar(conexao, 'INSERT INTO malas (viagem_id, nome, modelo) VALUES (?, ?, ?)', [viagem.id, nome, modelo])
            .then(resultado => resultado.insertId)
        : buscarMala(conexao, viagem.id, id)
            .then(() => consultar(conexao, 'UPDATE malas SET nome = ? WHERE id = ?', [nome, id]))
            .then(() => consultar(conexao, 'DELETE FROM mala_itens WHERE mala_id = ?', [id]))
            .then(() => id);

    return registro.then(malaId => {
        const linhas = itens.map(item => [malaId, item.roupa_id, item.quantidade]);
        const salvarItens = linhas.length
            ? consultar(conexao, 'INSERT INTO mala_itens (mala_id, roupa_id, quantidade) VALUES ?', [linhas])
            : Promise.resolve();
        return salvarItens.then(() => buscarMala(conexao, viagem.id, malaId));
    });
}
