import gerarJSON from '../services/geminiClient.js';

const prompt = `
    Você é um especialista em turismo.

    Sugira três atividades turísticas
    para Belo Horizonte, Minas Gerais.

    Retorne exclusivamente um objeto JSON contendo:

    - destino;
    - atividades: um array de objetos.

    Cada atividade deve possuir:

    - titulo;
    - local;
    - descricao.

    Responda em português do Brasil.
`;

gerarJSON(prompt, function (erro, resultado) {

    if (erro) {

        console.error('Status:', erro.status);

        console.error('Mensagem:', erro.message);

        process.exitCode = 1;

        return;
    }

    console.log('\nModelo utilizado:');

    console.log(resultado.modelo);

    console.log('\nDados recebidos:');

    console.log(
        JSON.stringify(resultado.dados, null, 4)
    );

    console.log('\nConsumo de tokens:');

    console.log(resultado.tokens);

});