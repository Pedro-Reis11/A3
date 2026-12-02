import { Router } from 'express';

import listarAtividades from './listarAtividades.js';
import buscarAtividadePorId from './buscarAtividadePorId.js';
import cadastrarAtividade from './cadastrarAtividade.js';
import atualizarAtividade from './atualizarAtividade.js';
import deletarAtividade from './deletarAtividade.js';

const router = Router({ mergeParams: true });

router.get('/', listarAtividades);
router.get('/:id', buscarAtividadePorId);
router.post('/', cadastrarAtividade);
router.put('/:id', atualizarAtividade);
router.delete('/:id', deletarAtividade);

export default router;
