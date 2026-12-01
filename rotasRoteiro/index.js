import { Router } from 'express';

import listarRoteiro from './listarRoteiro.js';
import buscarRoteiroPorId from './buscarRoteiroPorId.js';
import cadastrarRoteiro from './cadastrarRoteiro.js';
import atualizarRoteiro from './atualizarRoteiro.js';
import removerRoteiro from './removerRoteiro.js';

const router = Router();

router.get('/', listarRoteiro);
router.get('/:id', buscarRoteiroPorId);
router.post('/', cadastrarRoteiro);
router.put('/:id', atualizarRoteiro);
router.delete('/:id', removerRoteiro);

export default router;