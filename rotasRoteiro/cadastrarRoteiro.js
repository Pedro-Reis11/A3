import bd from '../bd.js';

export default function cadastrarRoteiro(req, res, next) {
  const { titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco } = req.body;

  if (!titulo || !local || !data_inicio || !data_fim)
    return res.status(400).json({ msg_erro: 'Título, local, data de início e data de fim são obrigatórios!' });

  const query = 'INSERT INTO roteiro (titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco) VALUES (?, ?, ?, ?, ?, ?, ?)';

  bd.query(query, [titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco], (erro, resultado) => {
    if (erro) {
    return next(erro);
}
    res.status(201).json({ id: resultado.insertId, titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco });
  });
}