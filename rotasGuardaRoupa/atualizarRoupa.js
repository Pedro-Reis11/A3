import bd from '../bd.js';
import validarId from '../utils/validarId.js';
import validarRoupa from '../utils/validarRoupa.js';

export default function atualizarRoupa(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    const body = req.body || {};

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    const camposPermitidos = [
        'nome',
        'estilo',
        'cor',
        'ocasiao',
        'clima'
    ];

    if (
        Object.keys(body).some(
            campo => !camposPermitidos.includes(campo)
        )
    ) {
        return res.status(400).json({
            mensagem: 'Campos de atualização inválidos'
        });
    }

    const erroValidacao = validarRoupa(body);

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const {
        nome,
        estilo,
        cor,
        ocasiao,
        clima
    } = body;

    const sql = `
        UPDATE roupa
        SET
            nome = ?,
            estilo = ?,
            cor = ?,
            ocasiao = ?,
            clima = ?
        WHERE id = ?
        AND usuario_id = ?
    `;

    const parametros = [
        nome.trim(),
        estilo.trim(),
        cor.trim(),
        ocasiao.trim(),
        clima.trim(),
        Number(id),
        usuarioId
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Roupa não encontrada'
            });
        }

        return res.status(200).json({
            mensagem: 'Roupa atualizada com sucesso'
        });
    });
}