import bd from '../bd.js';
import validarId from '../utils/validarId.js';

export default function atualizarMala(req, res, next) {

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
        'titulo',
        'descricao'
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

    const { titulo, descricao } = body;

    const campos = [];
    const parametros = [];

    if (titulo !== undefined) {

        if (
            typeof titulo !== 'string' ||
            !titulo.trim() ||
            titulo.trim().length > 100
        ) {
            return res.status(400).json({
                mensagem: 'Título inválido'
            });
        }

        campos.push('m.titulo = ?');
        parametros.push(titulo.trim());
    }

    if (descricao !== undefined) {

        if (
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

        campos.push('m.descricao = ?');
        parametros.push(descricao);
    }

    const sql = `
        UPDATE malas m

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        SET ${campos.join(', ')}

        WHERE m.id = ?
        AND v.usuario_id = ?
    `;

    parametros.push(Number(id), usuarioId);

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Mala não encontrada'
            });
        }

        return res.status(200).json({
            mensagem: 'Mala atualizada com sucesso'
        });
    });
}