import validarId from '../utils/validarId.js';

import gerarMalaService from '../services/malaService.js';

export default function gerarMala(req, res, next) {

    const { id } = req.params;

    const usuarioId = req.usuario.id;

    if (!validarId(id)) {

        return res.status(400).json({
            mensagem: 'ID inválido'
        });
    }

    if (
        process.env.MALA_MOCK !== 'true' ||
        process.env.NODE_ENV === 'production'
    ) {
        return res.status(503).json({
            mensagem: 'Gerador de malas indisponível'
        });
    }

    gerarMalaService(
        Number(id),
        usuarioId,
        function (erro, mala) {

            if (erro) {

                if (erro.status) {

                    return res.status(erro.status).json({
                        mensagem: erro.message
                    });
                }

                return next(erro);
            }

            return res.status(201).json({
                mensagem: 'Mala gerada com sucesso',
                mala
            });
        }
    );
}