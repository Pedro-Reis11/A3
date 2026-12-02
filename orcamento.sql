USE triplookai_teste;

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
