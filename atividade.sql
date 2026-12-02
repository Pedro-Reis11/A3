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

-- Atualiza instalações que já têm a tabela atividades.
SET @a3_sql_atividade = IF(
  EXISTS (
    SELECT 1 FROM information_schema.COLUMNS
    WHERE TABLE_SCHEMA = DATABASE() AND TABLE_NAME = 'atividades'
      AND COLUMN_NAME = 'custo_estimado'
  ),
  'DO 0',
  'ALTER TABLE atividades ADD COLUMN custo_estimado DECIMAL(10, 2) NULL CHECK (custo_estimado >= 0)'
);
PREPARE a3_atividade FROM @a3_sql_atividade;
EXECUTE a3_atividade;
DEALLOCATE PREPARE a3_atividade;
