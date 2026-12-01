import bd from '../../bd.js';

export default function atualizarOrcamento(req, res, next) {
    const { id } = req.params;
    const { valor_planejado, moeda } = req.body;

    if (!(Number(valor_planejado) > 0)
        || !/^[A-Z]{3}$/.test(moeda)) {
        return res.status(400).json({
            erro: 'Dados inválidos'
        });
    }

    const sql = `
        UPDATE orcamentos
        SET valor_planejado = ?, moeda = ?
        WHERE id = ?
    `;

    bd.query(sql, [valor_planejado, moeda, id],
        (erro, resultado) => {
             if (erro) {
                return next(erro);
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensagem: 'Orçamento não encontrado'
                });
            }

            res.json({
                mensagem: 'Orçamento atualizado com sucesso'
            });
        }
    );
}