import { Router } from 'express';
import { banco, buscarViagem, consultar, falha, idValido, transacao } from './dados.js';
import { buscarAtividade, listarAtividades, salvarAtividade } from './atividades.js';
import { buscarMala, listarMalas, salvarMala } from './malas.js';
import { buscarRoteiro, gerarRoteiro, gerarMala } from './geracao.js';

const router = Router({ mergeParams: true });

function responder(executar, status = 200) {
    return (req, res, next) => {
        Promise.resolve().then(() => {
            const viagemId = idValido(req.params.viagemId);
            const id = req.params.id === undefined ? null : idValido(req.params.id);
            return executar(viagemId, id, req.body);
        }).then(resultado => {
            if (status === 204) return res.status(status).end();
            res.status(status).json(resultado);
        }).catch(next);
    };
}

function cadastrarRotas(tabela, listar, buscar, salvar) {
    const rota = '/' + tabela;
    const gravar = (viagemId, id, dados) => transacao(conexao =>
        buscarViagem(conexao, viagemId, true).then(viagem => salvar(conexao, viagem, dados, id)));
    router.get(rota, responder(viagemId =>
        buscarViagem(banco, viagemId).then(() => listar(banco, viagemId))));
    router.get(rota + '/:id', responder((viagemId, id) => buscar(banco, viagemId, id)));
    router.post(rota, responder(gravar, 201));
    router.put(rota + '/:id', responder(gravar));
    router.delete(rota + '/:id', responder((viagemId, id) =>
        consultar(banco, 'DELETE FROM ' + tabela + ' WHERE viagem_id = ? AND id = ?', [viagemId, id])
            .then(resultado => {
                if (!resultado.affectedRows) throw falha(404, 'Registro não encontrado.');
            }), 204));
}

cadastrarRotas('atividades', listarAtividades, buscarAtividade, salvarAtividade);
cadastrarRotas('malas', listarMalas, buscarMala, salvarMala);

router.get('/roteiro', responder(viagemId =>
    buscarViagem(banco, viagemId).then(() => buscarRoteiro(banco, viagemId))));
router.post('/roteiro/gerar', responder(viagemId => buscarViagem(banco, viagemId).then(gerarRoteiro), 201));
router.post('/malas/gerar', responder(viagemId => buscarViagem(banco, viagemId).then(gerarMala), 201));

export default router;
