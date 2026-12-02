USE triplookai_teste;

INSERT INTO categorias (id, nome, descricao) VALUES
  ('10000000-0000-4000-8000-000000000001', 'Alimentação', 'Restaurantes e refeições'),
  ('10000000-0000-4000-8000-000000000002', 'Hospedagem', 'Hotéis e acomodações'),
  ('10000000-0000-4000-8000-000000000003', 'Transporte', 'Passagens e deslocamentos'),
  ('10000000-0000-4000-8000-000000000004', 'Passeios', 'Ingressos e atrações'),
  ('10000000-0000-4000-8000-000000000005', 'Compras', 'Compras pessoais e souvenirs'),
  ('10000000-0000-4000-8000-000000000006', 'Outros', 'Despesas diversas')
ON DUPLICATE KEY UPDATE
  descricao = VALUES(descricao);

INSERT INTO roteiro (titulo, descricao, local, data_inicio, data_fim, duracao_dias, preco) VALUES
('Roteiro Paris Clássica', 'Descubra os principais pontos turísticos de Paris em 7 dias', 'Paris, França', '2026-10-10 09:00:00', '2026-10-17 18:00:00', 7, 8500.00),
('Roteiro Rio de Janeiro Aventura', 'Conheça as praias, montanhas e cultura do Rio', 'Rio de Janeiro, Brasil', '2026-12-10 08:00:00', '2026-12-15 20:00:00', 5, 2500.00),
('Roteiro Orlando Parques', 'Visite os principais parques temáticos de Orlando', 'Orlando, Estados Unidos', '2027-01-15 10:00:00', '2027-01-25 17:00:00', 10, 9800.00),
('Roteiro Buenos Aires Gourmet', 'Experiência gastronômica e cultural em Buenos Aires', 'Buenos Aires, Argentina', '2026-09-20 11:00:00', '2026-09-25 19:00:00', 5, 4200.00),
('Roteiro Lisboa Histórica', 'Descubra a história e cultura de Lisboa', 'Lisboa, Portugal', '2026-10-20 10:00:00', '2026-10-27 18:00:00', 7, 6800.00);

INSERT INTO roupa
(nome, estilo, cor, ocasiao, clima)
VALUES
('Camiseta Oversized', 'Streetwear', 'Preto',
 'Casual', 'Verão / Quente'),

('Camisa de Linho', 'Old Money', 'Branco',
 'Passeio', 'Verão / Quente'),

('Blazer', 'Clássico', 'Bege',
 'Formal', 'Outono / Ameno'),

('Moletom', 'Streetwear', 'Cinza',
 'Casual', 'Inverno / Frio'),

('Calça de Alfaiataria', 'Elegante', 'Marrom',
 'Social', 'Outono / Ameno'),

('Jaqueta de Couro', 'Casual', 'Preto',
 'Noturno', 'Inverno / Frio'),

('Bermuda de Linho', 'Old Money', 'Bege',
 'Praia', 'Verão / Quente');
