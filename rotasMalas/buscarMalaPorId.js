import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function buscarMalaPorId(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sqlMala = `
        SELECT
            m.*,
            v.destino,
            v.data_inicio,
            v.data_fim,
            v.quantidade_pessoas

        FROM malas m

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        WHERE m.id = ?
        AND v.usuario_id = ?
    `;

    bd.query(
        sqlMala,
        [Number(id), usuarioId],
        function (erro, resultado) {

            if (erro) {
                return next(erro);
            }

            if (resultado.length === 0) {
                return res.status(404).json({
                    mensagem: 'Mala não encontrada'
                });
            }

            const mala = resultado[0];

            const sqlItens = `
                SELECT i.*

                FROM itens_mala i

                INNER JOIN malas m
                    ON i.mala_id = m.id

                INNER JOIN viagens v
                    ON m.viagem_id = v.id

                WHERE i.mala_id = ?
                AND v.usuario_id = ?

                ORDER BY
                    i.categoria ASC,
                    i.nome ASC,
                    i.id ASC
            `;

            bd.query(
                sqlItens,
                [Number(id), usuarioId],
                function (erro, itens) {

                    if (erro) {
                        return next(erro);
                    }

                    return res.status(200).json({
                        ...mala,
                        itens
                    });
                }
            );
        }
    );
}