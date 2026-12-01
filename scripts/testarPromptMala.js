import gerarJSON from '../services/geminiClient.js';

import criarPromptMala from '../prompts/malaPrompt.js';

import malaSchema from '../schemas/malaSchema.js';

import validarMalaIA from '../utils/validarMalaIA.js';


const contexto = {

    viagem: {

        destino: 'Florianópolis, SC',

        data_inicio: '2027-01-10',

        data_fim: '2027-01-14',

        quantidade_pessoas: 2,

        preferencias: {

            interesses: [
                'Praias',
                'Trilhas'
            ]
        }
    },

    roupas: [

        {
            id: 1,
            nome: 'Camiseta branca',
            estilo: 'Casual',
            cor: 'Branca',
            ocasiao: 'Passeio',
            clima: 'Quente'
        },

        {
            id: 2,
            nome: 'Bermuda preta',
            estilo: 'Casual',
            cor: 'Preta',
            ocasiao: 'Praia',
            clima: 'Quente'
        },

        {
            id: 3,
            nome: 'Tênis esportivo',
            estilo: 'Esportivo',
            cor: 'Preto',
            ocasiao: 'Trilha',
            clima: 'Ameno'
        },

        {
            id: 4,
            nome: 'Casaco cinza',
            estilo: 'Casual',
            cor: 'Cinza',
            ocasiao: 'Passeio',
            clima: 'Frio'
        }
    ],

    atividades: [

        {
            titulo: 'Passeio na praia',
            local: 'Praia da Joaquina',
            data_atividade: '2027-01-11'
        },

        {
            titulo: 'Trilha',
            local: 'Barra da Lagoa',
            data_atividade: '2027-01-12'
        }
    ],

    clima: null
};


const prompt = criarPromptMala(contexto);


gerarJSON(prompt, function (erro, resultado) {

    if (erro) {

        console.error(erro.status, erro.message);

        process.exitCode = 1;

        return;
    }

    const mala = resultado.dados;

    const erroValidacao = validarMalaIA(
        mala,
        contexto.roupas
    );

    if (erroValidacao) {

        console.error(
            'Mala inválida:',
            erroValidacao
        );

        process.exitCode = 1;

        return;
    }

    console.log('\nModelo utilizado:');

    console.log(resultado.modelo);

    console.log('\nMala validada com sucesso:');

    console.log(
        JSON.stringify(mala, null, 4)
    );

    console.log('\nQuantidade de itens:');

    console.log(mala.itens.length);

    console.log('\nTokens utilizados:');

    console.log(resultado.tokens);

}, malaSchema);