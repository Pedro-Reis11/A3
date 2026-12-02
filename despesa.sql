USE triplookai_teste;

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
