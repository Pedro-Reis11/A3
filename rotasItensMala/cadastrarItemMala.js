import bd from '../bd.js';
import validarId from '../utils/validarId.js';
import validarItemMala from '../utils/validarItemMala.js';

export default function cadastrarItemMala(req, res, next) {

    const { id } = req.params;
    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID da mala inválido'
        });
    }

    const {
        roupa_id = null,
        nome,
        categoria,
        quantidade = 1,
        justificativa = null
    } = req.body || {};

    const erroValidacao = validarItemMala({
        roupa_id,
        nome,
        categoria,
        quantidade,
        justificativa
    });

    if (erroValidacao) {
        return res.status(400).json({
            mensagem: erroValidacao
        });
    }

    const roupaId = roupa_id === null
        ? null
        : Number(roupa_id);

    const sql = `
        INSERT INTO itens_mala (
            mala_id,
            roupa_id,
            nome,
            categoria,
            quantidade,
            justificativa,
            origem
        )

        SELECT
            m.id,
            ?,
            COALESCE(r.nome, ?),
            ?,
            ?,
            ?,
            'USUARIO'

        FROM malas m

        INNER JOIN viagens v
            ON m.viagem_id = v.id

        LEFT JOIN roupa r
            ON r.id = ?
            AND r.usuario_id = v.usuario_id

        WHERE m.id = ?
        AND v.usuario_id = ?
        AND (? IS NULL OR r.id IS NOT NULL)
    `;

    const parametros = [
        roupaId,
        nome.trim(),
        categoria.trim(),
        quantidade,
        justificativa,
        roupaId,
        Number(id),
        usuarioId,
        roupaId
    ];

    bd.query(sql, parametros, function (erro, resultado) {

        if (erro) {
            return next(erro);
        }

        if (resultado.affectedRows === 0) {
            return res.status(404).json({
                mensagem: 'Mala ou roupa não encontrada'
            });
        }

        return res.status(201).json({
            mensagem: 'Item adicionado com sucesso',
            item: {
                id: resultado.insertId,
                mala_id: Number(id),
                roupa_id: roupaId,
                quantidade,
                quantidade_guardada: 0,
                origem: 'USUARIO',
                personalizada: false
            }
        });
    });
}