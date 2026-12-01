import bd from '../../bd.js';

export default function buscarOrcamentoPorId(req, res) {
    const { id } = req.params;

    const sql = 'SELECT * FROM orcamentos WHERE id = ?';

    bd.query(sql, [id], (erro, resultado) => {
        if (erro) {
            return res.status(500).json({
                erro: 'Erro ao buscar orçamento'
            });
        }

        if (resultado.length === 0) {
            return res.status(404).json({
                mensagem: 'Orçamento não encontrado'
            });
        }

        res.json(resultado[0]);
    });
}