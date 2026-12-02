USE triplookai_teste;

CREATE TABLE IF NOT EXISTS atividades (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  viagem_id INT UNSIGNED NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  data DATE NOT NULL,
  horario TIME NULL,
  local VARCHAR(160) NULL,
  custo_estimado DECIMAL(10, 2) NULL CHECK (custo_estimado >= 0),
  descricao VARCHAR(1000) NULL,
  origem ENUM('manual', 'ia') NOT NULL DEFAULT 'manual',
  FOREIGN KEY (viagem_id) REFERENCES viagens(id) ON DELETE CASCADE,
  INDEX idx_atividades_agenda (viagem_id, data, horario, id)
) ENGINE=InnoDB;
