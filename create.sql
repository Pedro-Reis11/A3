CREATE DATABASE IF NOT EXISTS triplookai
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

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

CREATE TABLE IF NOT EXISTS orcamentos (
  id CHAR(36) NOT NULL PRIMARY KEY,
  roteiro_id INT NOT NULL,
  valor_planejado DECIMAL(12, 2) NOT NULL,
  moeda CHAR(3) NOT NULL DEFAULT 'BRL',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT uq_orcamentos_roteiro UNIQUE (roteiro_id),
  CONSTRAINT fk_orcamentos_roteiro
    FOREIGN KEY (roteiro_id) REFERENCES roteiro(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_orcamentos_valor CHECK (valor_planejado > 0),
  CONSTRAINT chk_orcamentos_moeda CHECK (moeda REGEXP '^[A-Z]{3}$')
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS categorias (
  id CHAR(36) NOT NULL PRIMARY KEY,
  nome VARCHAR(50) NOT NULL,
  descricao VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT uq_categorias_nome UNIQUE (nome)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS despesas (
  id CHAR(36) NOT NULL PRIMARY KEY,
  orcamento_id CHAR(36) NOT NULL,
  categoria_id CHAR(36) NOT NULL,
  descricao VARCHAR(255) NOT NULL,
  valor DECIMAL(12, 2) NOT NULL,
  data_despesa DATE NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_despesas_orcamento
    FOREIGN KEY (orcamento_id) REFERENCES orcamentos(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT fk_despesas_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id)
    ON UPDATE CASCADE ON DELETE RESTRICT,
  CONSTRAINT chk_despesas_valor CHECK (valor > 0),
  INDEX idx_despesas_orcamento_data (orcamento_id, data_despesa),
  INDEX idx_despesas_orcamento_categoria (orcamento_id, categoria_id),
  INDEX idx_despesas_categoria (categoria_id)
) ENGINE=InnoDB;

INSERT INTO categorias (id, nome, descricao) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Alimentação', 'Restaurantes e refeições'),
  ('10000000-0000-4000-8000-000000000002', 'Hospedagem', 'Hotéis e acomodações'),
  ('10000000-0000-4000-8000-000000000003', 'Transporte', 'Passagens e deslocamentos'),
  ('10000000-0000-4000-8000-000000000004', 'Passeios', 'Ingressos e atrações'),
  ('10000000-0000-4000-8000-000000000005', 'Compras', 'Compras pessoais e souvenirs'),
  ('10000000-0000-4000-8000-000000000006', 'Outros', 'Despesas diversas')
ON DUPLICATE KEY UPDATE
  descricao = VALUES(descricao);