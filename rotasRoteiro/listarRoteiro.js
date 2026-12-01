import bd from '../bd.js';

export default function listarRoteiro(req, res, next) {

  const usuarioId = req.usuario.id;

  const sql = `
        SELECT
            r.id,
            r.viagem_id,
            r.titulo,
            r.descricao,
            r.modelo_ia,
            r.gerado_em,
            v.destino,
            v.data_inicio,
            v.data_fim
        FROM roteiro r
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        WHERE v.usuario_id = ?
        ORDER BY v.data_inicio ASC, r.id ASC
    `;

  bd.query(sql, [usuarioId], function (erro, resultado) {

    if (erro) {
      return next(erro);
    }

    return res.status(200).json(resultado);
  });
}