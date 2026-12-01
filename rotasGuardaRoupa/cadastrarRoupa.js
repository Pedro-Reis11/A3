import bd from '../bd.js';

export default function cadastrarRoupa(req, res, next) {
    const { nome, estilo, cor, ocasiao, clima } = req.body;

    if (!nome || !estilo || !cor || !ocasiao || !clima)
        return res.status(400).json({
            msg_erro: 'Todos os campos são obrigatórios!'
        });

    const query = 'INSERT INTO roupa (nome, estilo, cor, ocasiao, clima) VALUES (?, ?, ?, ?, ?)';

    bd.query(query, [nome, estilo, cor, ocasiao, clima], (erro, resultado) => {
        if (erro) {
    return next(erro);
}
        res.status(201).json({
            id: resultado.insertId,
            nome,
            estilo,
            cor,
            ocasiao,
            clima
        });
    });
}