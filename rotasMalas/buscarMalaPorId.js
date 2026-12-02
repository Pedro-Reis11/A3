import bd from '../bd.js';
import { idValido } from '../planejamento/dados.js';
import { buscarMala } from '../planejamento/malas.js';

export default function buscarMalaPorId(req, res, next) {
    const viagemId = idValido(req.params.viagemId);
    const id = idValido(req.params.id);

    buscarMala(bd, viagemId, id, (erro, registro) => {
        if (erro) return next(erro);
        res.json(registro);
    });
}
