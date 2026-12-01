import bd from '../../bd.js';
import { randomUUID } from 'node:crypto';

export default function cadastrarCategoria(req, res, next) {
    const { nome, descricao = null } = req.body;

    if (typeof nome !== 'string' || !nome.trim()
        || nome.length > 50) {
        return res.status(400).json({
            erro: 'Nome da categoria inválido'
        });
    }

    const id = randomUUID();

    const sql = `
        INSERT INTO categorias (id, nome, descricao)
        VALUES (?, ?, ?)
    `;

    bd.query(sql, [id, nome.trim(), descricao], (erro) => {
         if (erro) {
                return next(erro);
            }

        res.status(201).json({
            id,
            nome: nome.trim(),
            descricao
        });
    });
}