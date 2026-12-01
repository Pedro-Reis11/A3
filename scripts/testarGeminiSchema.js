import gerarJSON from '../services/geminiClient.js';

const schema = {

    type: 'object',

    properties: {

        destino: {
            type: 'string'
        },

        atividades: {

            type: 'array',

            items: {

                type: 'object',

                properties: {

                    titulo: {
                        type: 'string'
                    },

                    local: {
                        type: 'string'
                    },

                    descricao: {
                        type: 'string'
                    }
                },

                required: [
                    'titulo',
                    'local',
                    'descricao'
                ]
            }
        }
    },

    required: [
        'destino',
        'atividades'
    ]
};

const prompt = `
    Gere três atividades turísticas
    para Belo Horizonte, Minas Gerais.

    Responda em português do Brasil.
`;

gerarJSON(prompt, function (erro, resultado) {

    if (erro) {

        console.error(erro.status, erro.message);

        process.exitCode = 1;

        return;
    }

    console.log('Modelo:', resultado.modelo);

    console.log(
        JSON.stringify(resultado.dados, null, 4)
    );

}, schema);