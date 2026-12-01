import { Router } from 'express';
import pool from './db.js';
import { parseViagemId, validateViagem } from './viagens.validation.js';

const router = Router();

router.get('/', async (_req, res, next) => {
  try {
    const [rows] = await pool.execute(
      'SELECT id, destino, data_inicio, data_fim, orcamento, descricao, criado_em, atualizado_em FROM viagens ORDER BY data_inicio ASC, id ASC',
    );
    res.json(rows);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  try {
    const [rows] = await pool.execute(
      'SELECT id, destino, data_inicio, data_fim, orcamento, descricao, criado_em, atualizado_em FROM viagens WHERE id = ?',
      [id],
    );
    if (rows.length === 0) return res.status(404).json({ erro: 'Viagem não encontrada.' });
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  const { errors, value } = validateViagem(req.body);
  if (errors.length) return res.status(400).json({ erro: 'Confira os campos informados.', detalhes: errors });

  try {
    const [result] = await pool.execute(
      'INSERT INTO viagens (destino, data_inicio, data_fim, orcamento, descricao) VALUES (?, ?, ?, ?, ?)',
      [value.destino, value.data_inicio, value.data_fim, value.orcamento, value.descricao],
    );
    const [rows] = await pool.execute(
      'SELECT id, destino, data_inicio, data_fim, orcamento, descricao, criado_em, atualizado_em FROM viagens WHERE id = ?',
      [result.insertId],
    );
    res.status(201).json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  const { errors, value } = validateViagem(req.body);
  if (errors.length) return res.status(400).json({ erro: 'Confira os campos informados.', detalhes: errors });

  try {
    const [result] = await pool.execute(
      'UPDATE viagens SET destino = ?, data_inicio = ?, data_fim = ?, orcamento = ?, descricao = ? WHERE id = ?',
      [value.destino, value.data_inicio, value.data_fim, value.orcamento, value.descricao, id],
    );
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Viagem não encontrada.' });
    const [rows] = await pool.execute(
      'SELECT id, destino, data_inicio, data_fim, orcamento, descricao, criado_em, atualizado_em FROM viagens WHERE id = ?',
      [id],
    );
    res.json(rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  try {
    const [result] = await pool.execute('DELETE FROM viagens WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ erro: 'Viagem não encontrada.' });
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
