USE triplookai;

CREATE TABLE IF NOT EXISTS roteiro (
  id INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  local VARCHAR(255),
  data_inicio DATETIME,
  data_fim DATETIME,
  duracao_dias INT,
  preco DECIMAL(10, 2)
);
