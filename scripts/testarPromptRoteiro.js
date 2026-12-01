import gerarJSON from '../services/geminiClient.js';

import criarPromptRoteiro from '../prompts/roteiroPrompt.js';

import roteiroSchema from '../schemas/roteiroSchema.js';

import validarRoteiroIA from '../utils/validarRoteiroIA.js';


const viagem = {

    destino: 'Rio de Janeiro, RJ',

    data_inicio: '2027-07-10',

    data_fim: '2027-07-12',

    quantidade_pessoas: 2,

    preferencias: {

        interesses: [
            'Praias',
            'Gastronomia',
            'Pontos turísticos'
        ],

        ritmo: 'Moderado',

        transporte: 'Transporte público'
    }
};


const prompt = criarPromptRoteiro(viagem);


gerarJSON(prompt, function (erro, resultado) {

    if (erro) {

        console.error(erro.status, erro.message);

        process.exitCode = 1;

        return;
    }

    const roteiro = resultado.dados;

    const erroValidacao = validarRoteiroIA(
        roteiro,
        viagem
    );

    if (erroValidacao) {

        console.error(
            'Roteiro inválido:',
            erroValidacao
        );

        process.exitCode = 1;

        return;
    }

    console.log('\nModelo utilizado:');

    console.log(resultado.modelo);

    console.log('\nRoteiro validado com sucesso:');

    console.log(
        JSON.stringify(roteiro, null, 4)
    );

    console.log('\nQuantidade de atividades:');

    console.log(roteiro.atividades.length);

    console.log('\nTokens utilizados:');

    console.log(resultado.tokens);

}, roteiroSchema);