import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function removerRoteiro(req, res, next) {

  const { id } = req.params;
  const usuarioId = req.usuario.id;

  if (!validarId(id)) {
    return res.status(400).json({
      mensagem: 'ID inválido'
    });
  }

  bd.getConnection(function (erro, conexao) {

    if (erro) {
      return next(erro);
    }

    function cancelarTransacao(erro) {

      conexao.rollback(function () {
        conexao.release();
        return next(erro);
      });
    }

    conexao.beginTransaction(function (erro) {

      if (erro) {
        conexao.release();
        return next(erro);
      }

      const sqlBusca = `
                SELECT v.id AS viagem_id
                FROM viagens v
                INNER JOIN roteiro r
                    ON r.viagem_id = v.id
                WHERE r.id = ?
                AND v.usuario_id = ?
                FOR UPDATE
            `;

      conexao.query(
        sqlBusca,
        [Number(id), usuarioId],
        function (erro, resultado) {

          if (erro) {
            return cancelarTransacao(erro);
          }

          if (resultado.length === 0) {

            return conexao.rollback(function () {

              conexao.release();

              return res.status(404).json({
                mensagem: 'Roteiro não encontrado'
              });
            });
          }

          const viagemId = resultado[0].viagem_id;

          const sqlDelete = `
                        DELETE FROM roteiro
                        WHERE id = ?
                    `;

          conexao.query(
            sqlDelete,
            [Number(id)],
            function (erro) {

              if (erro) {
                return cancelarTransacao(erro);
              }

              const sqlUpdate = `
                                UPDATE viagens
                                SET status = 'PLANEJADA'
                                WHERE id = ?
                                AND status = 'ROTEIRO_GERADO'
                            `;

              conexao.query(
                sqlUpdate,
                [viagemId],
                function (erro) {

                  if (erro) {
                    return cancelarTransacao(erro);
                  }

                  conexao.commit(function (erro) {

                    if (erro) {
                      return cancelarTransacao(erro);
                    }

                    conexao.release();

                    return res.status(204).send();
                  });
                }
              );
            }
          );
        }
      );
    });
  });
}