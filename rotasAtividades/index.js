import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

import buscarAtividadePorId from './buscarAtividadePorId.js';
import atualizarAtividade from './atualizarAtividade.js';
import removerAtividade from './removerAtividade.js';

const router = Router();

router.use(autenticar);

router.get('/:id', buscarAtividadePorId);
router.patch('/:id', atualizarAtividade);
router.delete('/:id', removerAtividade);

export default router;