import 'dotenv/config';

import { GoogleGenAI } from '@google/genai';

const ia = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

const modelos = [
    'gemini-3.5-flash-lite',
    'gemini-3.1-flash-lite',
    'gemini-2.5-flash-lite',
    'gemini-2.5-flash'
];

function testarModelo(indice = 0) {

    if (indice >= modelos.length) {

        console.error(
            'Nenhum modelo respondeu com sucesso.'
        );

        process.exitCode = 1;

        return;
    }

    const modelo = modelos[indice];

    console.log(`\nTestando: ${modelo}`);

    ia.models.generateContent({

        model: modelo,

        contents: 'Responda apenas: OK'

    })
        .then(function (resposta) {

            if (!resposta.text?.trim()) {
                throw new Error('Resposta vazia');
            }

            console.log('Modelo funcionando!');
            console.log('Modelo:', modelo);
            console.log('Resposta:', resposta.text);

            console.log(
                `\nConfigure no .env:\nGEMINI_MODEL=${modelo}`
            );

        })
        .catch(function (erro) {

            console.error('Status:', erro.status);
            console.error('Mensagem:', erro.message);

            if (![503, 404, 500, 429].includes(
                Number(erro.status)
            )) {
                process.exitCode = 1;
                return;
            }

            console.log('Testando próximo modelo em 3 segundos...');

            setTimeout(function () {

                testarModelo(indice + 1);

            }, 3000);
        });
}

testarModelo();