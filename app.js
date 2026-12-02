import express from 'express';
import { fileURLToPath } from 'node:url';
import cors from 'cors';
import 'dotenv/config';

import errorHandler from './middlewares/errorHandler.js';
import rotasRoteiro from './rotasRoteiro/index.js';
import rotasFinanceiro from './rotasFinanceiro/index.js';
import rotasGuardaRoupa from './rotasGuardaRoupa/index.js';
import viagens from './rotasViagens/viagens.js';
import health from './rotasHealth/index.js';
import planejamento from './planejamento/rotas.js';
import rotasAtividades from './rotasAtividades/index.js';
import rotasMalas from './rotasMalas/index.js';

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json());

// Rotas
app.use('/roteiro', rotasRoteiro);
app.use('/financeiro', rotasFinanceiro);
app.use('/guardaRoupa', rotasGuardaRoupa);
app.use('/instalar', express.static(fileURLToPath(new URL('./landing/', import.meta.url))));
app.use('/health', health);
app.use('/viagens/:viagemId', planejamento);
app.use('/viagens/:viagemId/atividades', rotasAtividades);
app.use('/viagens/:viagemId/malas', rotasMalas);
app.use('/viagens', viagens);

app.use(errorHandler);

export default app;