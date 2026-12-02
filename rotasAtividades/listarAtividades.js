import bd from '../bd.js';
import { buscarViagem, idValido } from '../planejamento/dados.js';
import { listarAtividades as consultarAtividades } from '../planejamento/atividades.js';

export default function listarAtividades(req, res, next) {
    const viagemId = idValido(req.params.viagemId);

    buscarViagem(bd, viagemId, false, erro => {
        if (erro) return next(erro);
        consultarAtividades(bd, viagemId, (erro, registros) => {
            if (erro) return next(erro);
            res.json(registros);
        });
    });
}
