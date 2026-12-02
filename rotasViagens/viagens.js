import { Router } from 'express';
import { banco as pool, buscarViagem, consultar, falha, transacao } from '../planejamento/dados.js';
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
    const viagem = await transacao(conexao =>
      buscarViagem(conexao, id, true).then(() => consultar(conexao,
        'SELECT id FROM atividades WHERE viagem_id = ? AND (data < ? OR data > ?) LIMIT 1',
        [id, value.data_inicio, value.data_fim]
      )).then(atividades => {
        if (atividades.length) {
          throw falha(409, 'Há atividades fora do novo período. Ajuste as atividades primeiro.');
        }
        return consultar(conexao,
          'UPDATE viagens SET destino = ?, data_inicio = ?, data_fim = ?, orcamento = ?, descricao = ? WHERE id = ?',
          [value.destino, value.data_inicio, value.data_fim, value.orcamento, value.descricao, id]
        );
      }).then(() => buscarViagem(conexao, id))
    );
    res.json(viagem);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  try {
    await transacao(conexao =>
      buscarViagem(conexao, id, true).then(() => consultar(conexao,
        'SELECT roteiro_id FROM roteiros_gerados WHERE viagem_id = ?', [id]
      )).then(([vinculo]) => {
        if (!vinculo) return;
        return consultar(conexao, 'DELETE FROM roteiros_gerados WHERE viagem_id = ?', [id])
          .then(() => consultar(conexao, 'DELETE FROM roteiro WHERE id = ?', [vinculo.roteiro_id]));
      }).then(() => consultar(conexao, 'DELETE FROM viagens WHERE id = ?', [id]))
    );
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

export default router;
