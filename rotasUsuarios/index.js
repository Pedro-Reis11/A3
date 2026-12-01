import { Router } from 'express';
import cadastrarUsuario from './cadastrarUsuario.js';
import buscarUsuario from './buscarUsuario.js';
import autenticar from '../middlewares/autenticar.js';

const router = Router();

router.post('/', cadastrarUsuario);
router.get('/me', autenticar, buscarUsuario);

export default router;