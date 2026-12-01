import validarId from '../utils/validarId.js';

import gerarRoteiroService
    from '../services/roteiroService.js';

export default function gerarRoteiro(req, res, next) {

    const { id } = req.params;

    const usuarioId = req.usuario.id;

    if (!validarId(id)) {
        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    // Permite o gerador simulado apenas em desenvolvimento.
    if (process.env.ROTEIRO_MOCK !== 'true') {
        return res.status(503).json({
            mensagem: 'Gerador de roteiros indisponível'
        });
    }

    gerarRoteiroService(
        Number(id),
        usuarioId,
        function (erro, roteiro) {

            if (erro) {

                if (erro.status) {
                    return res.status(erro.status).json({
                        mensagem: erro.message
                    });
                }

                return next(erro);
            }

            return res.status(201).json({
                mensagem: 'Roteiro gerado com sucesso',
                roteiro: roteiro
            });
        }
    );
}