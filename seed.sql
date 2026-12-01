USE triplookai;

INSERT INTO categorias (nome, descricao)
VALUES
    ('Alimentação', 'Restaurantes e refeições'),
    ('Hospedagem', 'Hotéis e acomodações'),
    ('Transporte', 'Passagens e deslocamentos'),
    ('Passeios', 'Ingressos e atrações'),
    ('Compras', 'Compras pessoais e souvenirs'),
    ('Outros', 'Despesas diversas')
ON DUPLICATE KEY UPDATE
    id = categorias.id;