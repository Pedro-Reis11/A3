import bd from '../bd.js';

export default function cadastrarRoteiro(req, res) {
  const { titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco } = req.body;

  if (!titulo || !local || !data_inicio || !data_fim)
    return res.status(400).json({ msg_erro: 'Título, local, data de início e data de fim são obrigatórios!' });

  const query = 'INSERT INTO roteiro (titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco) VALUES (?, ?, ?, ?, ?, ?, ?)';

  bd.query(query, [titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco], (erro, resultado) => {
    if (erro)
      return res.status(500).json({ msg_erro: erro.message });

    res.status(201).json({ id: resultado.insertId, titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco });
  });
}