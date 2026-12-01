import { Router } from 'express';
import validarRoteiro from '../middlewares/validarRoteiro.js';

import listarRoteiro from './listarRoteiro.js';
import buscarRoteiroPorId from './buscarRoteiroPorId.js';
import cadastrarRoteiro from './cadastrarRoteiro.js';
import atualizarRoteiro from './atualizarRoteiro.js';
import removerRoteiro from './removerRoteiro.js';

const router = Router();

router.get('/', listarRoteiro);
router.get('/:id', buscarRoteiroPorId);
router.post('/',validarRoteiro, cadastrarRoteiro);
router.put('/:id',validarRoteiro, atualizarRoteiro);
router.delete('/:id', removerRoteiro);

export default router;