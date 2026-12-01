import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

import listarMalas from './listarMalas.js';
import buscarMalaPorId from './buscarMalaPorId.js';
import atualizarMala from './atualizarMala.js';
import removerMala from './removerMala.js';
import cadastrarItemMala
    from '../rotasItensMala/cadastrarItemMala.js';

import listarItensMala
    from '../rotasItensMala/listarItensMala.js';

import buscarProgressoMala from './buscarProgressoMala.js';

const router = Router();

router.use(autenticar);

router.get('/', listarMalas);

router.get('/:id', buscarMalaPorId);

router.patch('/:id', atualizarMala);

router.delete('/:id', removerMala);

router.post('/:id/itens', cadastrarItemMala);

router.get('/:id/itens', listarItensMala);

router.get('/:id/progresso', buscarProgressoMala);

export default router;