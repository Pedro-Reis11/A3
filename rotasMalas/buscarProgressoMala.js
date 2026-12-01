import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function buscarProgressoMala(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const sql = `
        SELECT
            m.id AS mala_id,

            COUNT(i.id) AS quantidade_itens,

            COALESCE(
                SUM(i.quantidade), 0
            ) AS quantidade_total,

            COALESCE(
                SUM(i.quantidade_guardada), 0
            ) AS quantidade_guardada,

            COALESCE(
                SUM(
                    i.quantidade -
                    i.quantidade_guardada
                ), 0
            ) AS quantidade_restante,

            COUNT(
                CASE
                    WHEN i.quantidade_guardada = i.quantidade
                    THEN i.id
                END
            ) AS itens_concluidos,

            COALESCE(
                ROUND(
                    SUM(i.quantidade_guardada) /
                    NULLIF(SUM(i.quantidade), 0) * 100,
                    2
                ), 0
            ) AS percentual_preparacao

        FROM malas m

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        LEFT JOIN itens_mala i
            ON i.mala_id = m.id

        WHERE m.id = ?
        AND v.usuario_id = ?

        GROUP BY m.id
    `;

    bd.query(
        sql,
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

            const progresso = resultado[0];

            const quantidadeItens =
                Number(progresso.quantidade_itens);

            const quantidadeTotal =
                Number(progresso.quantidade_total);

            const quantidadeGuardada =
                Number(progresso.quantidade_guardada);

            const quantidadeRestante =
                Number(progresso.quantidade_restante);

            const itensConcluidos =
                Number(progresso.itens_concluidos);

            const percentual =
                Number(progresso.percentual_preparacao);

            return res.status(200).json({
                mala_id: progresso.mala_id,

                quantidade_itens: quantidadeItens,

                quantidade_total: quantidadeTotal,

                quantidade_guardada: quantidadeGuardada,

                quantidade_restante: quantidadeRestante,

                itens_concluidos: itensConcluidos,

                percentual_preparacao: percentual,

                mala_pronta:
                    quantidadeTotal > 0 &&
                    quantidadeGuardada === quantidadeTotal
            });
        }
    );
}