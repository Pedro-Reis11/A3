import bd from '../../bd.js';

export default function listarOrcamentos(req, res, next) {
    const sql = 'SELECT * FROM orcamentos';

    bd.query(sql, (erro, resultado) => {
         if (erro) {
                return next(erro);
            }

        res.json(resultado);
    });
}