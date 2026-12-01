import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function atualizarItemMala(req, res, next) {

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

    const camposPermitidos = [
        'nome',
        'categoria',
        'quantidade',
        'justificativa'
    ];

    const camposRecebidos = Object.keys(body);

    if (
        camposRecebidos.length === 0 ||
        camposRecebidos.some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return res.status(400).json({
            mensagem: 'Campos de atualização inválidos'
        });
    }

    const {
        nome,
        categoria,
        quantidade,
        justificativa
    } = body;

    const campos = [];
    const parametros = [];

    if (nome !== undefined) {

        if (
            typeof nome !== 'string' ||
            !nome.trim() ||
            nome.trim().length > 100
        ) {
            return res.status(400).json({
                mensagem: 'Nome inválido'
            });
        }

        campos.push('i.nome = ?');
        parametros.push(nome.trim());
    }

    if (categoria !== undefined) {

        if (
            typeof categoria !== 'string' ||
            !categoria.trim() ||
            categoria.trim().length > 50
        ) {
            return res.status(400).json({
                mensagem: 'Categoria inválida'
            });
        }

        campos.push('i.categoria = ?');
        parametros.push(categoria.trim());
    }

    if (quantidade !== undefined) {

        if (
            !Number.isInteger(quantidade) ||
            quantidade < 1 ||
            quantidade > 2147483647
        ) {
            return res.status(400).json({
                mensagem: 'Quantidade inválida'
            });
        }

        campos.push('i.quantidade = ?');
        parametros.push(quantidade);
    }

    if (justificativa !== undefined) {

        if (
            justificativa !== null &&
            (
                typeof justificativa !== 'string' ||
                Buffer.byteLength(
                    justificativa, 'utf8'
                ) > 65535
            )
        ) {
            return res.status(400).json({
                mensagem: 'Justificativa inválida'
            });
        }

        campos.push('i.justificativa = ?');
        parametros.push(justificativa);
    }

    campos.push('i.personalizada = TRUE');

    let sql = `
        UPDATE itens_mala i

        INNER JOIN malas m
            ON i.mala_id = m.id

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        SET ${campos.join(', ')}

        WHERE i.id = ?
        AND v.usuario_id = ?
    `;

    parametros.push(Number(id), usuarioId);

    if (quantidade !== undefined) {

        sql += `
            AND i.quantidade_guardada <= ?
            AND (
                i.roupa_id IS NULL
                OR ? = 1
            )
        `;

        parametros.push(quantidade, quantidade);
    }

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {

            const sqlBusca = `
                SELECT i.id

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

                    return res.status(409).json({
                        mensagem: 'Quantidade incompatível com o estado do item'
                    });
                }
            );
        }

        return res.status(200).json({
            mensagem: 'Item atualizado com sucesso'
        });
    });
}