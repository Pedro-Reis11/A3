CREATE TABLE roteiro (
  id INT PRIMARY KEY AUTO_INCREMENT,
  titulo VARCHAR(255) NOT NULL,
  descricao TEXT,
  local VARCHAR(255),
  data_inicio DATETIME,
  data_fim DATETIME,
  duracao_dias INT,
  preco DECIMAL(10, 2)
);

INSERT INTO roteiro (titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco) VALUES
('Roteiro Paris Clássica', 'Descubra os principais pontos turísticos de Paris em 7 dias', 'Paris, França', '2026-10-10 09:00:00', '2026-10-17 18:00:00', 7, 8500.00),
('Roteiro Rio de Janeiro Aventura', 'Conheça as praias, montanhas e cultura do Rio', 'Rio de Janeiro, Brasil', '2026-12-10 08:00:00', '2026-12-15 20:00:00', 5, 2500.00),
('Roteiro Orlando Parques', 'Visite os principais parques temáticos de Orlando', 'Orlando, Estados Unidos', '2027-01-15 10:00:00', '2027-01-25 17:00:00', 10, 9800.00),
('Roteiro Buenos Aires Gourmet', 'Experiência gastronômica e cultural em Buenos Aires', 'Buenos Aires, Argentina', '2026-09-20 11:00:00', '2026-09-25 19:00:00', 5, 4200.00),
('Roteiro Lisboa Histórica', 'Descubra a história e cultura de Lisboa', 'Lisboa, Portugal', '2026-10-20 10:00:00', '2026-10-27 18:00:00', 7, 6800.00);
