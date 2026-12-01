import bd from '../bd.js';

export default function atualizarRoteiro(req, res) {
  const { id } = req.params;
  const { titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco } = req.body;

  if (!id)
    return res.status(400).json({ msg_erro: 'ID do roteiro é obrigatório!' });

  if (!titulo || !local || !data_inicio || !data_fim)
    return res.status(400).json({ msg_erro: 'Título, local, data de início e data de fim são obrigatórios!' });

  const query = 'UPDATE roteiro SET titulo = ?, descricao = ?, local = ?, data_inicio = ?, data_fim = ?, duracao_dias = ?, preco = ? WHERE id_roteiro = ?';

  bd.query(query, [titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco, id], (erro, resultado) => {
    if (erro)
      return res.status(500).json({ msg_erro: erro.message });

    if (resultado.affectedRows === 0)
      return res.status(404).json({ msg_erro: 'Roteiro não encontrado!' });

    res.json({ id, titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco });
  });
}