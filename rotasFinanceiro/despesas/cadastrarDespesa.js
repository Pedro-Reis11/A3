import bd from '../../bd.js';
import { randomUUID } from 'node:crypto';

export default function cadastrarDespesa(req, res, next) {
    const {
        orcamento_id,
        categoria_id,
        descricao,
        valor,
        data_despesa
    } = req.body;

    if (
        !orcamento_id ||
        !categoria_id ||
        typeof descricao !== 'string' ||
        !descricao.trim() ||
        !(Number(valor) > 0) ||
        !data_despesa
    ) {
        return res.status(400).json({
            erro: 'Dados da despesa inválidos'
        });
    }

    const id = randomUUID();

    const sql = `
        INSERT INTO despesas (
            id,
            orcamento_id,
            categoria_id,
            descricao,
            valor,
            data_despesa
        )
        VALUES (?, ?, ?, ?, ?, ?)
    `;

    bd.query(sql, [
        id,
        orcamento_id,
        categoria_id,
        descricao,
        valor,
        data_despesa
    ], (erro) => {
         if (erro) {
                return next(erro);
            }

        res.status(201).json({
            id,
            orcamento_id,
            categoria_id,
            descricao,
            valor,
            data_despesa
        });
    });
}