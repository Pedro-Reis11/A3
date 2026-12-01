import bd from '../bd.js';

export default function listarRoupas(req, res, next) {

    const usuarioId = req.usuario.id;

    let sql = `
        SELECT
            id,
            nome,
            estilo,
            cor,
            ocasiao,
            clima
        FROM roupa
        WHERE usuario_id = ?
    `;

    const parametros = [usuarioId];

    const filtrosPermitidos = [
        'estilo',
        'cor',
        'ocasiao',
        'clima'
    ];

    for (const filtro of filtrosPermitidos) {

        const valor = req.query[filtro];

        if (valor !== undefined) {

            if (
                typeof valor !== 'string' ||
                !valor.trim() ||
                valor.trim().length > 50
            ) {
                return res.status(400).json({
                    mensagem: `Filtro ${filtro} inválido`
                });
            }

            sql += ` AND ${filtro} = ?`;

            parametros.push(valor.trim());
        }
    }

    sql += ' ORDER BY nome ASC, id ASC';

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
} import bd from '../bd.js';

export default function listarRoupas(req, res, next) {

    const usuarioId = req.usuario.id;

    let sql = `
        SELECT
            id,
            nome,
            estilo,
            cor,
            ocasiao,
            clima
        FROM roupa
        WHERE usuario_id = ?
    `;

    const parametros = [usuarioId];

    const filtrosPermitidos = [
        'estilo',
        'cor',
        'ocasiao',
        'clima'
    ];

    for (const filtro of filtrosPermitidos) {

        const valor = req.query[filtro];

        if (valor !== undefined) {

            if (
                typeof valor !== 'string' ||
                !valor.trim() ||
                valor.trim().length > 50
            ) {
                return res.status(400).json({
                    mensagem: `Filtro ${filtro} inválido`
                });
            }

            sql += ` AND ${filtro} = ?`;

            parametros.push(valor.trim());
        }
    }

    sql += ' ORDER BY nome ASC, id ASC';

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(200).json(resultado);
    });
}