import bd from '../bd.js';
import { buscarViagem, idValido } from '../planejamento/dados.js';
import { listarMalas as consultarMalas } from '../planejamento/malas.js';

export default function listarMalas(req, res, next) {
    const viagemId = idValido(req.params.viagemId);

    buscarViagem(bd, viagemId, false, erro => {
        if (erro) return next(erro);
        consultarMalas(bd, viagemId, null, (erro, registros) => {
            if (erro) return next(erro);
            res.json(registros);
        });
    });
}
