import { randomUUID } from 'node:crypto';
import bd from '../../bd.js';
import { falha, idValido, transacao } from '../../planejamento/dados.js';

export function listarDespesasDoRoteiro(req, res, next) {
    const roteiroId = idValido(req.params.id);
    bd.query(`
        SELECT d.*, c.nome AS categoria, o.moeda
        FROM despesas d
        JOIN orcamentos o ON o.id = d.orcamento_id
        JOIN categorias c ON c.id = d.categoria_id
        WHERE o.roteiro_id = ?
        ORDER BY d.data_despesa DESC, d.created_at DESC, d.id
    `, [roteiroId], (erro, despesas) => {
        if (erro) return next(erro);
        res.json(despesas);
    });
}

export function cadastrarDespesaDoRoteiro(req, res, next) {
    const roteiroId = idValido(req.params.id);
    const { categoria_id, descricao, valor, data_despesa } = req.body ?? {};
    const data = typeof data_despesa === 'string' ? new Date(data_despesa + 'T00:00:00Z') : null;
    if (typeof categoria_id !== 'string' || !categoria_id
        || typeof descricao !== 'string' || !descricao.trim() || descricao.trim().length > 255
        || !['string', 'number'].includes(typeof valor) || !/^\d{1,10}(\.\d{1,2})?$/.test(String(valor))
        || Number(valor) <= 0 || !Number.isFinite(data?.getTime())
        || data.toISOString().slice(0, 10) !== data_despesa) {
        return next(falha(400, 'Confira a descrição, o valor, a data e a categoria da despesa.'));
    }

    const id = randomUUID();
    transacao((conexao, concluir) => {
        conexao.query(`
            SELECT COALESCE(r.preco, v.orcamento) AS valor_planejado, o.id AS orcamento_id, o.moeda
            FROM roteiro r
            JOIN roteiros_gerados g ON g.roteiro_id = r.id
            JOIN viagens v ON v.id = g.viagem_id
            LEFT JOIN orcamentos o ON o.roteiro_id = r.id
            WHERE r.id = ? FOR UPDATE
        `, [roteiroId], (erro, [roteiro] = []) => {
            if (erro) return concluir(erro);
            if (!roteiro) return concluir(falha(404, 'Roteiro da viagem não encontrado.'));
            if (roteiro.moeda && roteiro.moeda !== 'BRL') {
                return concluir(falha(409, 'O orçamento existente usa outra moeda. Use o orçamento em reais para lançar despesas nesta tela.'));
            }
            function gravar(orcamentoId) {
                conexao.query(`
                    INSERT INTO despesas (id, orcamento_id, categoria_id, descricao, valor, data_despesa)
                    VALUES (?, ?, ?, ?, ?, ?)
                `, [id, orcamentoId, categoria_id, descricao.trim(), valor, data_despesa], concluir);
            }
            if (roteiro.orcamento_id) return gravar(roteiro.orcamento_id);
            if (!(Number(roteiro.valor_planejado) > 0)) {
                return concluir(falha(400, 'Informe um orçamento maior que zero na viagem para registrar despesas.'));
            }
            const orcamentoId = randomUUID();
            conexao.query('INSERT INTO orcamentos (id, roteiro_id, valor_planejado) VALUES (?, ?, ?)',
                [orcamentoId, roteiroId, roteiro.valor_planejado], erro => {
                    if (erro) return concluir(erro);
                    gravar(orcamentoId);
                });
        });
    }, erro => {
        if (erro) return next(erro);
        res.status(201).json({ id });
    });
}
