import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function atualizarRoteiro(req, res, next) {

  const { id } = req.params;
  const usuarioId = req.usuario.id;
  const { titulo, descricao } = req.body || {};

  if (!validarId(id)) {
    return res.status(400).json({
      mensagem: 'ID inválido'
    });
  }

  if (
    typeof titulo !== 'string' ||
    !titulo.trim() ||
    titulo.trim().length > 255
  ) {
    return res.status(400).json({
      mensagem: 'Título inválido'
    });
  }

  if (
    descricao !== undefined &&
    descricao !== null &&
    (
      typeof descricao !== 'string' ||
      Buffer.byteLength(descricao, 'utf8') > 65535
    )
  ) {
    return res.status(400).json({
      mensagem: 'Descrição inválida'
    });
  }

  const sql = `
        UPDATE roteiro r
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        SET
            r.titulo = ?,
            r.descricao = CASE
                WHEN ? THEN ?
                ELSE r.descricao
            END
        WHERE r.id = ?
        AND v.usuario_id = ?
    `;

  const parametros = [
    titulo.trim(),
    descricao !== undefined,
    descricao ?? null,
    Number(id),
    usuarioId
  ];

  bd.query(sql, parametros, function (erro, resultado) {

    if (erro) {
      return next(erro);
    }

    if (resultado.affectedRows === 0) {
      return res.status(404).json({
        mensagem: 'Roteiro não encontrado'
      });
    }

    return res.status(200).json({
      mensagem: 'Roteiro atualizado com sucesso'
    });
  });
}