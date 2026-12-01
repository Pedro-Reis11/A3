import { Router } from 'express';

import listarRoupas from './listarRoupas.js';
import buscarRoupaPorId from './buscarRoupaPorId.js';
import cadastrarRoupa from './cadastrarRoupa.js';
import atualizarRoupa from './atualizarRoupa.js';
import deletarRoupa from './deletarRoupa.js';

const router = Router();

router.use(autenticar);

router.get('/', listarRoupas);
router.get('/:id', buscarRoupaPorId);
router.post('/', cadastrarRoupa);
router.put('/:id', atualizarRoupa);
router.delete('/:id', deletarRoupa);

export default router;