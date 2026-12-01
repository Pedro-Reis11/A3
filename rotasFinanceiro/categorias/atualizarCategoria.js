import bd from '../../bd.js';

export default function atualizarCategoria(req, res, next) {
    const { id } = req.params;
    const { nome, descricao = null } = req.body;

    if (typeof nome !== 'string' || !nome.trim()
        || nome.length > 50) {
        return res.status(400).json({
            erro: 'Nome inválido'
        });
    }

    const sql = `
        UPDATE categorias
        SET nome = ?, descricao = ?
        WHERE id = ?
    `;

    bd.query(sql, [nome.trim(), descricao, id],
        (erro, resultado) => {
             if (erro) {
                return next(erro);
            }

            if (resultado.affectedRows === 0) {
                return res.status(404).json({
                    mensagem: 'Categoria não encontrada'
                });
            }

            res.json({
                mensagem: 'Categoria atualizada com sucesso'
            });
        }
    );
}