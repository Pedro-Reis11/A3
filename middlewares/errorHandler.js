export default function errorHandler(erro, req, res, next) {

    if (res.headersSent) {
        return next(erro);
    }

    if (Number.isInteger(erro.status) && erro.status >= 400 && erro.status < 600) {
        return res.status(erro.status).json({ mensagem: erro.type === "entity.parse.failed" ? "JSON inválido." : erro.message });
    }

    switch (erro.code) {

        case 'ER_DUP_ENTRY':
            return res.status(409).json({
                mensagem: 'Registro já cadastrado'
            });

        case 'ER_NO_REFERENCED_ROW_2':
            return res.status(400).json({
                mensagem: 'Registro relacionado não encontrado'
            });

        case 'ER_ROW_IS_REFERENCED_2':
            return res.status(409).json({
                mensagem: 'Registro possui relacionamentos'
            });

        case 'ER_CHECK_CONSTRAINT_VIOLATED':
            return res.status(400).json({
                mensagem: 'Dados violam uma regra do banco'
            });

        default:
            console.error(erro);
            return res.status(500).json({
                mensagem: 'Erro interno do servidor'
            });
    }
}