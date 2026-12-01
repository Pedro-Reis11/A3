import bd from '../bd.js';

export default function deletarRoupa(req, res) {
    const { id } = req.params;

    const query = 'DELETE FROM roupa WHERE id = ?';

    bd.query(query, [id], (erro, resultado) => {
        if (erro)
            return res.status(500).json({ msg_erro: erro.message });

        if (resultado.affectedRows === 0)
            return res.status(404).json({
                mensagem: 'Roupa não encontrada!'
            });

        res.json({
            mensagem: 'Roupa removida com sucesso!'
        });
    });
}