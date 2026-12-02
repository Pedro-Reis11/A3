import { Router } from 'express';

import listarMalas from './listarMalas.js';
import buscarMalaPorId from './buscarMalaPorId.js';
import cadastrarMala from './cadastrarMala.js';
import atualizarMala from './atualizarMala.js';
import deletarMala from './deletarMala.js';

const router = Router({ mergeParams: true });

router.get('/', listarMalas);
router.get('/:id', buscarMalaPorId);
router.post('/', cadastrarMala);
router.put('/:id', atualizarMala);
router.delete('/:id', deletarMala);

export default router;
