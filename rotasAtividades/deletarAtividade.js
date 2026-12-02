import bd from '../bd.js';
import { falha, idValido } from '../planejamento/dados.js';

export default function deletarAtividade(req, res, next) {
    const viagemId = idValido(req.params.viagemId);
    const id = idValido(req.params.id);

    bd.query('DELETE FROM atividades WHERE viagem_id = ? AND id = ?', [viagemId, id], (erro, resultado) => {
        if (erro) return next(erro);
        if (!resultado.affectedRows) return next(falha(404, 'Registro não encontrado.'));
        res.status(204).end();
    });
}
