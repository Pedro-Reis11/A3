import bd from '../bd.js';
import { idValido } from '../planejamento/dados.js';
import { buscarAtividade } from '../planejamento/atividades.js';

export default function buscarAtividadePorId(req, res, next) {
    const viagemId = idValido(req.params.viagemId);
    const id = idValido(req.params.id);

    buscarAtividade(bd, viagemId, id, (erro, registro) => {
        if (erro) return next(erro);
        res.json(registro);
    });
}
