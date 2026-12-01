import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function atualizarChecklist(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const body = req.body || {};

    if (
        typeof body !== 'object' ||
        Array.isArray(body)
    ) {
        return res.status(400).json({
            mensagem: 'Corpo da requisição inválido'
        });
    }

    const campos = Object.keys(body);

    if (
        campos.length !== 1 ||
        !campos.includes('quantidade_guardada')
    ) {
        return res.status(400).json({
            mensagem: 'Informe somente a quantidade guardada'
        });
    }

    const { quantidade_guardada } = body;

    if (
        !Number.isInteger(quantidade_guardada) ||
        quantidade_guardada < 0 ||
        quantidade_guardada > 2147483647
    ) {
        return res.status(400).json({
            mensagem: 'Quantidade guardada inválida'
        });
    }

    const sql = `
        UPDATE itens_mala i

        INNER JOIN malas m
            ON i.mala_id = m.id

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        SET i.quantidade_guardada = ?

        WHERE i.id = ?
        AND v.usuario_id = ?
        AND ? <= i.quantidade
    `;

    const parametros = [
        quantidade_guardada,
        Number(id),
        usuarioId,
        quantidade_guardada
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {

            const sqlBusca = `
                SELECT
                    i.id,
                    i.quantidade,
                    i.quantidade_guardada

                FROM itens_mala i

                INNER JOIN malas m
                    ON i.mala_id = m.id

                INNER JOIN viagens v
                    ON m.viagem_id = v.id

                WHERE i.id = ?
                AND v.usuario_id = ?
            `;

            return bd.query(
                sqlBusca,
                [Number(id), usuarioId],
                function (erro, itens) {

                    if (erro) {
                        return next(erro);
                    }

                    if (itens.length === 0) {
                        return res.status(404).json({
                            mensagem: 'Item não encontrado'
                        });
                    }

                    const item = itens[0];

                    if (
                        item.quantidade_guardada ===
                        quantidade_guardada
                    ) {
                        return res.status(200).json({
                            mensagem: 'Checklist atualizado',
                            id: Number(id),
                            quantidade_guardada
                        });
                    }

                    return res.status(409).json({
                        mensagem: 'Quantidade incompatível com o estado atual do item',
                        quantidade_total: item.quantidade
                    });
                }
            );
        }

        return res.status(200).json({
            mensagem: 'Checklist atualizado',
            id: Number(id),
            quantidade_guardada
        });
    });
}