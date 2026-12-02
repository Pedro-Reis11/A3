import { Router } from 'express';

import listarRoteiro from './listarRoteiro.js';
import buscarRoteiroPorId from './buscarRoteiroPorId.js';
import atualizarRoteiro from './atualizarRoteiro.js';
import removerRoteiro from './removerRoteiro.js';

const router = Router();

router.get('/', listarRoteiro);
router.get('/:id', buscarRoteiroPorId);
router.post('/', (_req, res) => res.status(405).json({
  mensagem: 'Para criar um roteiro, use POST /viagens/:viagemId/roteiro/gerar.'
}));
router.put('/:id', atualizarRoteiro);
router.delete('/:id', removerRoteiro);

export default router;