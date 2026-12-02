import { buscarViagem, idValido, transacao } from '../planejamento/dados.js';
import { atualizarMala as editarMala } from '../planejamento/malas.js';

export default function atualizarMala(req, res, next) {
    const viagemId = idValido(req.params.viagemId);
    const id = idValido(req.params.id);

    transacao((conexao, concluir) => {
        buscarViagem(conexao, viagemId, true, (erro, viagem) => {
            if (erro) return concluir(erro);
            editarMala(conexao, viagem, req.body, id, concluir);
        });
    }, (erro, registro) => {
        if (erro) return next(erro);
        res.json(registro);
    });
}
