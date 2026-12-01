import bd from '../bd.js';

export default function removerRoteiro(req, res, next) {
  const { id } = req.params;

  if (!id)
    return res.status(400).json({ msg_erro: 'ID do roteiro é obrigatório!' });

  bd.query('DELETE FROM roteiro WHERE id_roteiro = ?', [id], (erro, resultado) => {
    if (erro) {
    return next(erro);
}
    if (resultado.affectedRows === 0)
      return res.status(404).json({ msg_erro: 'Roteiro não encontrado!' });

    res.json({ msg: 'Roteiro removido com sucesso!' });
  });
}