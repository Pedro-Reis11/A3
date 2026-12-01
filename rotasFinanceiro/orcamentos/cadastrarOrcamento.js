import bd from '../../bd.js';
import { randomUUID } from 'node:crypto';

export default function cadastrarOrcamento(req, res) {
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
                if (erro.code === 'ER_DUP_ENTRY') {
                    return res.status(409).json({
                        erro: 'Este roteiro já possui um orçamento'
                    });
                }

                if (erro.code === 'ER_NO_REFERENCED_ROW_2') {
                    return res.status(400).json({
                        erro: 'Roteiro inexistente'
                    });
                }

                return res.status(500).json({
                    erro: 'Erro ao cadastrar orçamento'
                });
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