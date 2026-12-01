import { Router } from 'express';

import autenticar from '../middlewares/autenticar.js';

// Orçamentos
import listarOrcamentos from './orcamentos/listarOrcamentos.js';
import buscarOrcamentoPorId from './orcamentos/buscarOrcamentoPorId.js';
import cadastrarOrcamento from './orcamentos/cadastrarOrcamento.js';
import atualizarOrcamento from './orcamentos/atualizarOrcamento.js';
import removerOrcamento from './orcamentos/removerOrcamento.js';
import resumoOrcamento
    from './orcamentos/resumoOrcamento.js';

import gastosPorCategoria
    from './orcamentos/gastosPorCategoria.js';

import evolucaoDespesas
    from './orcamentos/evolucaoDespesas.js';

// Categorias
import listarCategorias from './categorias/listarCategorias.js';
import buscarCategoriaPorId from './categorias/buscarCategoriaPorId.js';

// Despesas
import listarDespesas from './despesas/listarDespesas.js';
import buscarDespesaPorId from './despesas/buscarDespesaPorId.js';
import cadastrarDespesa from './despesas/cadastrarDespesa.js';
import atualizarDespesa from './despesas/atualizarDespesa.js';
import removerDespesa from './despesas/removerDespesa.js';

const router = Router();

router.use(autenticar);

// Orçamentos
router.get('/orcamentos', listarOrcamentos);
router.get('/orcamentos/:id', buscarOrcamentoPorId);
router.post('/orcamentos', cadastrarOrcamento);
router.put('/orcamentos/:id', atualizarOrcamento);
router.delete('/orcamentos/:id', removerOrcamento);
router.get(
    '/orcamentos/:id/resumo',
    resumoOrcamento
);

router.get(
    '/orcamentos/:id/categorias',
    gastosPorCategoria
);

router.get(
    '/orcamentos/:id/evolucao',
    evolucaoDespesas
);

// Categorias
router.get('/categorias', listarCategorias);
router.get('/categorias/:id', buscarCategoriaPorId);

// Despesas
router.get('/despesas', listarDespesas);
router.get('/despesas/:id', buscarDespesaPorId);
router.post('/despesas', cadastrarDespesa);
router.put('/despesas/:id', atualizarDespesa);
router.delete('/despesas/:id', removerDespesa);

export default router;