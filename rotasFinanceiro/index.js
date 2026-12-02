import { Router } from 'express';

// Orçamentos
import listarOrcamentos from './orcamentos/listarOrcamentos.js';
import buscarOrcamentoPorId from './orcamentos/buscarOrcamentoPorId.js';
import cadastrarOrcamento from './orcamentos/cadastrarOrcamento.js';
import atualizarOrcamento from './orcamentos/atualizarOrcamento.js';
import removerOrcamento from './orcamentos/removerOrcamento.js';

// Categorias
import listarCategorias from './categorias/listarCategorias.js';
import buscarCategoriaPorId from './categorias/buscarCategoriaPorId.js';
import cadastrarCategoria from './categorias/cadastrarCategoria.js';
import atualizarCategoria from './categorias/atualizarCategoria.js';
import removerCategoria from './categorias/removerCategoria.js';

// Despesas
import listarDespesas from './despesas/listarDespesas.js';
import buscarDespesaPorId from './despesas/buscarDespesaPorId.js';
import cadastrarDespesa from './despesas/cadastrarDespesa.js';
import { listarDespesasDoRoteiro, cadastrarDespesaDoRoteiro } from './despesas/despesasDoRoteiro.js';
import atualizarDespesa from './despesas/atualizarDespesa.js';
import removerDespesa from './despesas/removerDespesa.js';

const router = Router();

// Orçamentos
router.get('/orcamentos', listarOrcamentos);
router.get('/orcamentos/:id', buscarOrcamentoPorId);
router.post('/orcamentos', cadastrarOrcamento);
router.put('/orcamentos/:id', atualizarOrcamento);
router.delete('/orcamentos/:id', removerOrcamento);

// Categorias
router.get('/categorias', listarCategorias);
router.get('/categorias/:id', buscarCategoriaPorId);
router.post('/categorias', cadastrarCategoria);
router.put('/categorias/:id', atualizarCategoria);
router.delete('/categorias/:id', removerCategoria);

// Despesas
router.get('/roteiros/:id/despesas', listarDespesasDoRoteiro);
router.post('/roteiros/:id/despesas', cadastrarDespesaDoRoteiro);
router.get('/despesas', listarDespesas);
router.get('/despesas/:id', buscarDespesaPorId);
router.post('/despesas', cadastrarDespesa);
router.put('/despesas/:id', atualizarDespesa);
router.delete('/despesas/:id', removerDespesa);

export default router;