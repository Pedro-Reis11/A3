import bd from '../../bd.js';
import validarId from '../../utils/validarId.js';
import validarValorMonetario
    from '../../utils/validarValorMonetario.js';

export default function cadastrarOrcamento(req, res, next) {

    const usuarioId = req.usuario.id;

    const {
        viagem_id,
        valor_planejado,
        moeda = 'BRL'
    } = req.body || {};

    if (!validarId(viagem_id)) {
        return res.status(400).json({
            mensagem: 'ID da viagem inválido'
        });
    }

    if (!validarValorMonetario(valor_planejado)) {
        return res.status(400).json({
            mensagem: 'Valor planejado inválido'
        });
    }

    if (
        typeof moeda !== 'string' ||
        !/^[A-Z]{3}$/.test(moeda)
    ) {
        return res.status(400).json({
            mensagem: 'Moeda inválida'
        });
    }

    const sql = `
        INSERT INTO orcamentos (
            viagem_id,
            valor_planejado,
            moeda
        )
        SELECT
            v.id,
            ?,
            ?
        FROM viagens v
        WHERE v.id = ?
        AND v.usuario_id = ?
    `;

    const parametros = [
        valor_planejado,
        moeda,
        Number(viagem_id),
        usuarioId
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Viagem não encontrada'
            });
        }

        return res.status(201).json({
            mensagem: 'Orçamento cadastrado com sucesso',
            orcamento: {
                id: resultado.insertId,
                viagem_id: Number(viagem_id),
                valor_planejado,
                moeda
            }
        });
    });
}