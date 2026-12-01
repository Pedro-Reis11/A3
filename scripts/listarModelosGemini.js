import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

const ia = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY
});

ia.models.list({
    config: {
        pageSize: 100
    }
})
    .then(function (resultado) {

        resultado.page.forEach(function (modelo) {

            console.log(modelo.name);

        });

    })
    .catch(function (erro) {

        console.error('Status:', erro.status);
        console.error('Mensagem:', erro.message);

    });