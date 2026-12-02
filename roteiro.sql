USE triplookai_teste;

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

CREATE TABLE IF NOT EXISTS roteiros_gerados (
  viagem_id INT UNSIGNED PRIMARY KEY,
  roteiro_id INT NOT NULL UNIQUE,
  modelo VARCHAR(120) NOT NULL,
  gerado_em TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (viagem_id) REFERENCES viagens(id) ON DELETE RESTRICT,
  FOREIGN KEY (roteiro_id) REFERENCES roteiro(id) ON DELETE RESTRICT
) ENGINE=InnoDB;
