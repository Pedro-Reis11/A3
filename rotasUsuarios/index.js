import { Router } from 'express';
import cadastrarUsuario from './cadastrarUsuario.js';

const router = Router();

router.post('/', cadastrarUsuario);

export default router;