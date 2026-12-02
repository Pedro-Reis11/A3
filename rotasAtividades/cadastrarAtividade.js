import { buscarViagem, idValido, transacao } from '../planejamento/dados.js';
import { buscarAtividade, inserirAtividades } from '../planejamento/atividades.js';

export default function cadastrarAtividade(req, res, next) {
    const viagemId = idValido(req.params.viagemId);

    transacao((conexao, concluir) => {
        buscarViagem(conexao, viagemId, true, (erro, viagem) => {
            if (erro) return concluir(erro);
            inserirAtividades(conexao, viagem, [req.body], 'manual', (erro, resultado) => {
                if (erro) return concluir(erro);
                buscarAtividade(conexao, viagemId, resultado.insertId, concluir);
            });
        });
    }, (erro, registro) => {
        if (erro) return next(erro);
        res.status(201).json(registro);
    });
}
