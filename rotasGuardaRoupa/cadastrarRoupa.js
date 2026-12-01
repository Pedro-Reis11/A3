import bd from '../bd.js';
import validarRoupa from '../utils/validarRoupa.js';

export default function cadastrarRoupa(req, res, next) {

    const usuarioId = req.usuario.id;

    const {
        nome,
        estilo,
        cor,
        ocasiao,
        clima
    } = req.body || {};

    const erroValidacao = validarRoupa({
        nome,
        estilo,
        cor,
        ocasiao,
        clima
    });

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const sql = `
        INSERT INTO roupa (
            usuario_id,
            nome,
            estilo,
            cor,
            ocasiao,
            clima
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const parametros = [
        usuarioId,
        nome.trim(),
        estilo.trim(),
        cor.trim(),
        ocasiao.trim(),
        clima.trim()
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(201).json({
            mensagem: 'Roupa cadastrada com sucesso',
            roupa: {
                id: resultado.insertId,
                nome: nome.trim(),
                estilo: estilo.trim(),
                cor: cor.trim(),
                ocasiao: ocasiao.trim(),
                clima: clima.trim()
            }
        });
    });
}