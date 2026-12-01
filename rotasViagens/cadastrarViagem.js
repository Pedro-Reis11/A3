import bd from '../bd.js';
import validarViagem from '../utils/validarViagem.js';

export default function cadastrarViagem(req, res, next) {

    const usuarioId = req.usuario.id;

    const {
        destino,
        data_inicio,
        data_fim,
        quantidade_pessoas = 1,
        preferencias = null
    } = req.body || {};

    const erroValidacao = validarViagem({
        destino,
        data_inicio,
        data_fim,
        quantidade_pessoas,
        preferencias
    });

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const sql = `
        INSERT INTO viagens (
            usuario_id,
            destino,
            data_inicio,
            data_fim,
            quantidade_pessoas,
            preferencias
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    const parametros = [
        usuarioId,
        destino.trim(),
        data_inicio,
        data_fim,
        quantidade_pessoas,
        preferencias === null
            ? null
            : JSON.stringify(preferencias)
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        return res.status(201).json({
            mensagem: 'Viagem cadastrada com sucesso',
            viagem: {
                id: resultado.insertId,
                usuario_id: usuarioId,
                destino: destino.trim(),
                data_inicio,
                data_fim,
                quantidade_pessoas,
                preferencias,
                status: 'PLANEJADA'
            }
        });
    });
}