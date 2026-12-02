import { Router } from 'express';

import bd from '../bd.js';
import { buscarViagem, idValido } from './dados.js';
import { buscarRoteiro, gerarRoteiro, gerarMala } from './geracao.js';

const router = Router({ mergeParams: true });

router.get('/roteiro', (req, res, next) => {
    const viagemId = idValido(req.params.viagemId);
    buscarViagem(bd, viagemId, false, erro => {
        if (erro) return next(erro);
        buscarRoteiro(bd, viagemId, (erro, roteiro) => {
            if (erro) return next(erro);
            res.json(roteiro);
        });
    });
});

router.post('/roteiro/gerar', (req, res, next) => {
    const viagemId = idValido(req.params.viagemId);
    buscarViagem(bd, viagemId, false, (erro, viagem) => {
        if (erro) return next(erro);
        gerarRoteiro(viagem, (erro, roteiro) => {
            if (erro) return next(erro);
            res.status(201).json(roteiro);
        });
    });
});

router.post('/malas/gerar', (req, res, next) => {
    const viagemId = idValido(req.params.viagemId);
    buscarViagem(bd, viagemId, false, (erro, viagem) => {
        if (erro) return next(erro);
        gerarMala(viagem, (erro, mala) => {
            if (erro) return next(erro);
            res.status(201).json(mala);
        });
    });
});

export default router;
