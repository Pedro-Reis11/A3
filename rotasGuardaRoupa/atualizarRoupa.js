import bd from '../bd.js';

export default function atualizarRoupa(req, res) {
    const { id } = req.params;

    const { nome, estilo, cor, ocasiao, clima } = req.body;

    if (!nome || !estilo || !cor || !ocasiao || !clima)
        return res.status(400).json({
            msg_erro: 'Todos os campos são obrigatórios para atualização!'
        });

    const query = 'UPDATE roupa SET nome = ?, estilo = ?, cor = ?, ocasiao = ?, clima = ? WHERE id = ?';

    bd.query(query, [nome, estilo, cor, ocasiao, clima, id], (erro, resultado) => {
        if (erro)
            return res.status(500).json({ msg_erro: erro.message });

        if (resultado.affectedRows === 0)
            return res.status(404).json({
                mensagem: 'Roupa não encontrada para atualização!'
            });

        res.json({
            mensagem: 'Roupa atualizada!',
            id,
            nome,
            estilo,
            cor,
            ocasiao,
            clima
        });
    });
}