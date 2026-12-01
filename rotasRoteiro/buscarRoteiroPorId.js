import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function buscarRoteiroPorId(req, res, next) {

  const { id } = req.params;
  const usuarioId = req.usuario.id;

  if (!validarId(id)) {
    return res.status(400).json({
      mensagem: 'ID inválido'
    });
  }

  const sql = `
        SELECT
            r.*,
            v.destino,
            v.data_inicio,
            v.data_fim
        FROM roteiro r
        INNER JOIN viagens v
            ON r.viagem_id = v.id
        WHERE r.id = ?
        AND v.usuario_id = ?
    `;

  bd.query(sql, [Number(id), usuarioId],
    function (erro, resultado) {

      if (erro) {
        return next(erro);
      }

      if (resultado.length === 0) {
        return res.status(404).json({
          mensagem: 'Roteiro não encontrado'
        });
      }

      const roteiro = resultado[0];

      const sqlAtividades = `
                SELECT a.*
                FROM atividades a
                INNER JOIN roteiro r
                    ON a.roteiro_id = r.id
                INNER JOIN viagens v
                    ON r.viagem_id = v.id
                WHERE a.roteiro_id = ?
                AND v.usuario_id = ?
                ORDER BY
                    a.data_atividade ASC,
                    a.ordem ASC,
                    a.hora_inicio ASC,
                    a.id ASC
            `;

      bd.query(
        sqlAtividades,
        [roteiro.id, usuarioId],
        function (erro, atividades) {

          if (erro) {
            return next(erro);
          }

          return res.status(200).json({
            ...roteiro,
            atividades
          });
        }
      );
    }
  );
}