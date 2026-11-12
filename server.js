import express from 'express';
import cors from 'cors';

// Rotas de roteiro
import listarRoteiro from './rotasRoteiro/listarRoteiro.js';
import buscarRoteiroPorId from './rotasRoteiro/buscarRoteiroPorId.js';
import cadastrarRoteiro from './rotasRoteiro/cadastrarRoteiro.js';
import atualizarRoteiro from './rotasRoteiro/atualizarRoteiro.js';
import removerRoteiro from './rotasRoteiro/removerRoteiro.js';

const app = express();
app.use(cors());
app.use(express.json());

// Roteiro
app.get('/roteiros', listarRoteiro);
app.get('/roteiros/:id', buscarRoteiroPorId);
app.post('/roteiros', cadastrarRoteiro);
app.put('/roteiros/:id', atualizarRoteiro);
app.delete('/roteiros/:id', removerRoteiro);

const PORTA = 3000;
app.listen(PORTA, () => {
  console.log(`Servidor rodando em http://localhost:${PORTA}`);
});