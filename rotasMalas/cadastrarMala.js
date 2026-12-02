import { buscarViagem, idValido, transacao } from '../planejamento/dados.js';
import { inserirMala } from '../planejamento/malas.js';

export default function cadastrarMala(req, res, next) {
    const viagemId = idValido(req.params.viagemId);

    transacao((conexao, concluir) => {
        buscarViagem(conexao, viagemId, true, (erro, viagem) => {
            if (erro) return concluir(erro);
            inserirMala(conexao, viagem, req.body, null, concluir);
        });
    }, (erro, registro) => {
        if (erro) return next(erro);
        res.status(201).json(registro);
    });
}
