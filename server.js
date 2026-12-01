import app from './app.js';
import bd from './bd.js';

const PORTA = Number(process.env.PORT || 3000);

bd.query('SELECT 1', function (erro) {

    if (erro) {
        console.error(
            'Erro ao conectar com o banco:',
            erro.message
        );

        process.exit(1);
    }

    console.log('Banco de dados conectado com sucesso!');

    app.listen(PORTA, function () {
        console.log(`Servidor rodando na porta ${PORTA}`);
    });
});