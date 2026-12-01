import 'dotenv/config';

import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

const modelo = process.env.GEMINI_MODEL;

if (!apiKey || !modelo) {

    console.error('Configurações do Gemini ausentes');

    process.exit(1);
}

const ia = new GoogleGenAI({
    apiKey
});

const prompt = `
    Você é um planejador de viagens.

    Crie um roteiro turístico de um dia
    para Belo Horizonte, Minas Gerais.

    O roteiro deve possuir três atividades.

    Retorne um objeto JSON contendo:

    - titulo: título do roteiro;
    - descricao: descrição do roteiro;
    - atividades: array de atividades.

    Cada atividade deve possuir:

    - titulo;
    - local;
    - hora_inicio no formato HH:MM:SS.

    Responda em português do Brasil.
`;

ia.models.generateContent({

    model: modelo,

    contents: prompt,

    config: {
        responseMimeType: 'application/json'
    }

})
    .then(function (resposta) {

        if (!resposta.text) {
            throw new Error('Resposta vazia');
        }

        const roteiro = JSON.parse(resposta.text);

        console.log('\nRoteiro recebido:\n');

        console.log(
            JSON.stringify(roteiro, null, 4)
        );

        console.log('\nTipo do roteiro:');

        console.log(typeof roteiro);

        console.log('\nAtividades:\n');

        if (!Array.isArray(roteiro.atividades)) {

            throw new Error(
                'O roteiro não possui um array de atividades'
            );
        }

        roteiro.atividades.forEach(function (atividade) {

            console.log(
                `${atividade.hora_inicio} - ${atividade.titulo}`
            );
        });

    })
    .catch(function (erro) {

        console.error(
            'Falha ao gerar ou processar roteiro:',
            erro.status || erro.code || erro.name
        );

        process.exitCode = 1;
    });