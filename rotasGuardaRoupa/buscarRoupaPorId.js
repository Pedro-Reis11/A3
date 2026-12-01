import bd from '../bd.js';

export default function buscarRoupaPorId(req, res) {
    const { id } = req.params;

    const query = 'SELECT id, nome, estilo, cor, ocasiao, clima FROM roupa WHERE id = ?';

    bd.query(query, [id], (erro, resultado) => {
        if (erro)
            return res.status(500).json({ msg_erro: erro.message });

        if (resultado.length === 0)
            return res.status(404).json({
                msg_erro: `Nenhuma roupa encontrada com ID ${id}.`
            });

        return res.json(resultado[0]);
    });
}