import bd from '../../bd.js';
import { randomUUID } from 'node:crypto';

export default function cadastrarOrcamento(req, res, next) {
    const {
        roteiro_id,
        valor_planejado,
        moeda = 'BRL'
    } = req.body;

    if (!roteiro_id || !(Number(valor_planejado) > 0)
        || !/^[A-Z]{3}$/.test(moeda)) {
        return res.status(400).json({
            erro: 'Dados do orçamento inválidos'
        });
    }

    const id = randomUUID();

    const sql = `
        INSERT INTO orcamentos
        (id, roteiro_id, valor_planejado, moeda)
        VALUES (?, ?, ?, ?)
    `;

    bd.query(
        sql,
        [id, roteiro_id, valor_planejado, moeda],
        (erro) => {
             if (erro) {
                return next(erro);
            }

            res.status(201).json({
                id,
                roteiro_id,
                valor_planejado,
                moeda
            });
        }
    );
}