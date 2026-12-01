import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

import buscarItemMalaPorId from './buscarItemMalaPorId.js';
import atualizarItemMala from './atualizarItemMala.js';
import removerItemMala from './removerItemMala.js';
import atualizarChecklist from './atualizarChecklist.js';

const router = Router();

router.use(autenticar);

router.get('/:id', buscarItemMalaPorId);

router.patch('/:id', atualizarItemMala);

router.patch('/:id/checklist', atualizarChecklist);

router.delete('/:id', removerItemMala);

export default router;