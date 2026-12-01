-- TRIPLOOK AI - GUARDA-ROUPA VIRTUAL

-- 1. CRIAÇÃO DO BANCO DE DADOS

DROP DATABASE IF EXISTS triplook_ai;

CREATE DATABASE triplook_ai;

USE triplook_ai;


-- 2. CRIAÇÃO DA TABELA

CREATE TABLE roupa (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    estilo VARCHAR(50) NOT NULL,
    cor VARCHAR(50) NOT NULL,
    ocasiao VARCHAR(50) NOT NULL,
    clima VARCHAR(50) NOT NULL
);


-- 3. INSERÇÃO DE DADOS DE TESTE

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