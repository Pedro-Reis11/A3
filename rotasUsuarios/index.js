import { Router } from 'express';

import cadastrarUsuario from './cadastrarUsuario.js';
import buscarUsuario from './buscarUsuario.js';
import atualizarUsuario from './atualizarUsuario.js';
import alterarSenha from './alterarSenha.js';
import removerUsuario from './removerUsuario.js';

import autenticar from '../middlewares/autenticar.js';

const router = Router();

// Rotas públicas
router.post('/', cadastrarUsuario);

// Middleware para todas as rotas abaixo
router.use(autenticar);

// Rotas protegidas
router.get('/me', buscarUsuario);
router.put('/me', atualizarUsuario);
router.patch('/me/senha', alterarSenha);
router.delete('/me', removerUsuario);

export default router;