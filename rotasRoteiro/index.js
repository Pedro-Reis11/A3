import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

import listarRoteiro from './listarRoteiro.js';
import buscarRoteiroPorId from './buscarRoteiroPorId.js';
import atualizarRoteiro from './atualizarRoteiro.js';
import removerRoteiro from './removerRoteiro.js';

const router = Router();

router.use(autenticar);

router.get('/', listarRoteiro);
router.get('/:id', buscarRoteiroPorId);
router.patch('/:id', atualizarRoteiro);
router.delete('/:id', removerRoteiro);

export default router;