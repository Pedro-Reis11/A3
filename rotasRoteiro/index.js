import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';
import cadastrarAtividade
    from '../rotasAtividades/cadastrarAtividade.js';
import listarAtividades
    from '../rotasAtividades/listarAtividades.js';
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
router.post('/:id/atividades', cadastrarAtividade);
router.get('/:id/atividades', listarAtividades);

export default router;