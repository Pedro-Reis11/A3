import 'dotenv/config';

import { GoogleGenAI } from '@google/genai';

const apiKey = process.env.GEMINI_API_KEY;

const modelo = process.env.GEMINI_MODEL;

if (!apiKey || !modelo) {

    console.error(
        'Configure GEMINI_API_KEY e GEMINI_MODEL no .env'
    );

    process.exit(1);
}

const ia = new GoogleGenAI({
    apiKey: apiKey
});

const prompt = `
    Você é um assistente de viagens.

    Sugira três pontos turísticos para visitar
    em Belo Horizonte, Minas Gerais.

    Responda em português do Brasil,
    de maneira simples e objetiva.
`;

console.log('Enviando requisição ao Gemini...');

ia.models.generateContent({

    model: modelo,

    contents: prompt

})
    .then(function (resposta) {

        if (resposta.usageMetadata) {

            console.log('\nConsumo da requisição:');

            console.log(
                'Tokens de entrada:',
                resposta.usageMetadata.promptTokenCount
            );

            console.log(
                'Tokens da resposta:',
                resposta.usageMetadata.candidatesTokenCount
            );

            console.log(
                'Total de tokens:',
                resposta.usageMetadata.totalTokenCount
            );
        }

        if (!resposta.text) {
            throw new Error('O Gemini retornou uma resposta vazia');
        }

        console.log('\nResposta da inteligência artificial:\n');

        console.log(resposta.text);

    })
    .catch(function (erro) {

        console.error(
            'Erro ao consultar Gemini:',
            erro.status || erro.code || 'DESCONHECIDO'
        );

        process.exitCode = 1;
    });