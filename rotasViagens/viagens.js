import { Router } from 'express';
import bd from '../bd.js';
import { buscarViagem, falha, transacao } from '../planejamento/dados.js';
import { parseViagemId, validateViagem } from './viagens.validation.js';

const router = Router();

router.get('/', (_req, res, next) => {
  bd.query('SELECT * FROM viagens ORDER BY data_inicio ASC, id ASC', (erro, viagens) => {
    if (erro) return next(erro);
    res.json(viagens);
  });
});

router.get('/:id', (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  bd.query('SELECT * FROM viagens WHERE id = ?', [id], (erro, [viagem] = []) => {
    if (erro) return next(erro);
    if (!viagem) return res.status(404).json({ erro: 'Viagem não encontrada.' });
    res.json(viagem);
  });
});

router.post('/', (req, res, next) => {
  const { errors, value } = validateViagem(req.body);
  if (errors.length) return res.status(400).json({ erro: 'Confira os campos informados.', detalhes: errors });

  bd.query(
    'INSERT INTO viagens (destino, data_inicio, data_fim, orcamento, descricao) VALUES (?, ?, ?, ?, ?)',
    [value.destino, value.data_inicio, value.data_fim, value.orcamento, value.descricao],
    (erro, resultado) => {
      if (erro) return next(erro);
      buscarViagem(bd, resultado.insertId, false, (erro, viagem) => {
        if (erro) return next(erro);
        res.status(201).json(viagem);
      });
    }
  );
});

router.put('/:id', (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  const { errors, value } = validateViagem(req.body);
  if (errors.length) return res.status(400).json({ erro: 'Confira os campos informados.', detalhes: errors });

  transacao((conexao, concluir) => {
    buscarViagem(conexao, id, true, erro => {
      if (erro) return concluir(erro);
      conexao.query('SELECT id FROM atividades WHERE viagem_id = ? AND (data < ? OR data > ?) LIMIT 1',
        [id, value.data_inicio, value.data_fim], (erro, atividades) => {
          if (erro) return concluir(erro);
          if (atividades.length) {
            return concluir(falha(409, 'Há atividades fora do novo período. Ajuste as atividades primeiro.'));
          }
          conexao.query(
            'UPDATE viagens SET destino = ?, data_inicio = ?, data_fim = ?, orcamento = ?, descricao = ? WHERE id = ?',
            [value.destino, value.data_inicio, value.data_fim, value.orcamento, value.descricao, id], erro => {
              if (erro) return concluir(erro);
              buscarViagem(conexao, id, false, concluir);
            }
          );
        });
    });
  }, (erro, viagem) => {
    if (erro) return next(erro);
    res.json(viagem);
  });
});

router.delete('/:id', (req, res, next) => {
  const id = parseViagemId(req.params.id);
  if (!id) return res.status(400).json({ erro: 'ID de viagem inválido.' });

  transacao((conexao, concluir) => {
    function excluirViagem() {
      conexao.query('DELETE FROM viagens WHERE id = ?', [id], concluir);
    }

    buscarViagem(conexao, id, true, erro => {
      if (erro) return concluir(erro);
      conexao.query('SELECT roteiro_id FROM roteiros_gerados WHERE viagem_id = ?', [id], (erro, [vinculo] = []) => {
        if (erro) return concluir(erro);
        if (!vinculo) return excluirViagem();
        conexao.query('DELETE FROM roteiros_gerados WHERE viagem_id = ?', [id], erro => {
          if (erro) return concluir(erro);
          conexao.query('DELETE FROM roteiro WHERE id = ?', [vinculo.roteiro_id], erro => {
            if (erro) return concluir(erro);
            excluirViagem();
          });
        });
      });
    });
  }, erro => {
    if (erro) return next(erro);
    res.status(204).end();
  });
});

export default router;
