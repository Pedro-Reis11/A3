import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

import buscarItemMalaPorId from './buscarItemMalaPorId.js';
import atualizarItemMala from './atualizarItemMala.js';
import removerItemMala from './removerItemMala.js';

const router = Router();

router.use(autenticar);

router.get('/:id', buscarItemMalaPorId);

router.patch('/:id', atualizarItemMala);

router.delete('/:id', removerItemMala);

export default router;