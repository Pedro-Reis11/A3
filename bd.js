import mysql from 'mysql';

const bd = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: '', // coloque sua senha do MySQL aqui se tiver
  database: 'viagem_db' // mude para o nome do seu banco se necessário
});

bd.connect((erro) => {
  if (erro) {
    console.error('Erro ao conectar ao banco de dados:', erro.message);
    return;
  }
  console.log('Conectado ao banco de dados!');
});

export default bd;