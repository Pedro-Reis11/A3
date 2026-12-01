import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

import listarMalas from './listarMalas.js';
import buscarMalaPorId from './buscarMalaPorId.js';
import atualizarMala from './atualizarMala.js';
import removerMala from './removerMala.js';

const router = Router();

router.use(autenticar);

router.get('/', listarMalas);

router.get('/:id', buscarMalaPorId);

router.patch('/:id', atualizarMala);

router.delete('/:id', removerMala);

export default router;