import express from 'express';
import cors from 'cors';
import 'dotenv/config';

import errorHandler from './middlewares/errorHandler.js';
import rotasRoteiro from './rotasRoteiro/index.js';
import rotasFinanceiro from './rotasFinanceiro/index.js';

const app = express();

app.use(cors({
    origin: process.env.FRONTEND_URL
}));

app.use(express.json());

// Rotas
app.use('/roteiros', rotasRoteiro);
app.use('/financeiro', rotasFinanceiro);

app.use(errorHandler);

export default app;