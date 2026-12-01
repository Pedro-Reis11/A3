import 'dotenv/config';

import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

const modeloPrincipal = process.env.GEMINI_MODEL;

const modelosAlternativos = (
    process.env.GEMINI_FALLBACK_MODELS || ''
)
    .split(',')
    .map(function (modelo) {
        return modelo.trim();
    })
    .filter(Boolean);

const modelos = [...new Set([
    modeloPrincipal,
    ...modelosAlternativos
].filter(Boolean))];

const ia = apiKey
    ? new GoogleGenAI({ apiKey })
    : null;


function criarErro(status, mensagem) {

    const erro = new Error(mensagem);

    erro.status = status;

    return erro;
}


function permiteFallback(erro) {

    const status = Number(erro.status);

    return [500, 502, 503, 504].includes(status);
}


export default function gerarJSON(
    prompt,
    callback,
    schema = null
) {

    if (!ia || modelos.length === 0) {

        return callback(
            criarErro(
                503,
                'Serviço de inteligência artificial não configurado'
            )
        );
    }

    if (typeof prompt !== 'string' || !prompt.trim()) {

        return callback(
            criarErro(400, 'Prompt inválido')
        );
    }

    const config = {
        responseMimeType: 'application/json'
    };

    if (schema !== null) {

        config.responseJsonSchema = schema;
    }

    function tentarModelo(indice) {

        if (indice >= modelos.length) {

            return callback(
                criarErro(
                    503,
                    'Inteligência artificial temporariamente indisponível'
                )
            );
        }

        const modelo = modelos[indice];

        console.log(`[Gemini] Consultando ${modelo}`);

        Promise.resolve()
            .then(function () {

                return ia.models.generateContent({
                    model: modelo,
                    contents: prompt,
                    config
                });

            })
            .then(function (resposta) {

                if (!resposta.text?.trim()) {

                    throw criarErro(
                        502,
                        'Resposta vazia da inteligência artificial'
                    );
                }

                let dados;

                try {

                    dados = JSON.parse(resposta.text);

                } catch {

                    throw criarErro(
                        502,
                        'JSON inválido retornado pela inteligência artificial'
                    );
                }

                return {
                    modelo,
                    dados,
                    tokens: resposta.usageMetadata || null
                };

            })
            .then(function (resultado) {

                callback(null, resultado);

            }, function (erro) {

                const status = Number(erro.status);

                console.error(
                    `[Gemini] Falha em ${modelo}:`,
                    status || erro.name
                );

                if (permiteFallback(erro)) {

                    return tentarModelo(indice + 1);
                }

                if (status === 429) {

                    return callback(
                        criarErro(
                            429,
                            'Limite de utilização da inteligência artificial atingido'
                        )
                    );
                }

                return callback(
                    criarErro(
                        502,
                        'Não foi possível consultar a inteligência artificial'
                    )
                );
            });
    }

    tentarModelo(0);
}