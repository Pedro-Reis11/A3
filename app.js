import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import rotasAtividades from './rotasAtividades/index.js';
import rotasAuth from './rotasAuth/index.js';
import rotasHealth from './rotasHealth/index.js';
import errorHandler from './middlewares/errorHandler.js';
import rotasRoteiro from './rotasRoteiro/index.js';
import rotasFinanceiro from './rotasFinanceiro/index.js';
import rotasGuardaRoupa from './rotasGuardaRoupa/index.js'
import rotasUsuarios from './rotasUsuarios/index.js';
import rotasViagens from './rotasViagens/index.js';
import rotasMalas from './rotasMalas/index.js';
import rotasItensMala from './rotasItensMala/index.js';

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json());

// Rotas
app.use('/health', rotasHealth);
app.use('/roteiro', rotasRoteiro);
app.use('/financeiro', rotasFinanceiro);
app.use('/guardaRoupa', rotasGuardaRoupa)
app.use('/usuarios', rotasUsuarios);
app.use('/auth', rotasAuth);
app.use('/viagens', rotasViagens);
app.use('/atividades', rotasAtividades);
app.use('/malas', rotasMalas);
app.use('/itens-mala', rotasItensMala);

app.use(errorHandler);

export default app;