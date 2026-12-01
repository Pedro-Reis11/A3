import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';
import buscarRoteiroPorViagem
    from '../rotasRoteiro/buscarRoteiroPorViagem.js';

import cadastrarViagem from './cadastrarViagem.js';
import listarViagens from './listarViagens.js';
import buscarViagemPorId from './buscarViagemPorId.js';
import atualizarViagem from './atualizarViagem.js';
import removerViagem from './removerViagem.js';

const router = Router();

router.use(autenticar);

router.post('/', cadastrarViagem);
router.get('/', listarViagens);
router.get('/:id', buscarViagemPorId);
router.put('/:id', atualizarViagem);
router.delete('/:id', removerViagem);
router.get('/:id/roteiro', buscarRoteiroPorViagem);

export default router;