import bd from '../../bd.js';

export default function listarOrcamentos(req, res) {
    const sql = 'SELECT * FROM orcamentos';

    bd.query(sql, (erro, resultado) => {
        if (erro) {
            return res.status(500).json({
                erro: 'Erro ao listar orçamentos'
            });
        }

        res.json(resultado);
    });
}