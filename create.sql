CREATE DATABASE IF NOT EXISTS triplookai
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_0900_ai_ci;

USE triplookai;


-- =========================================
-- USUÁRIOS
-- =========================================

CREATE TABLE usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL UNIQUE,
    senha_hash VARCHAR(255) NOT NULL,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- VIAGENS
-- =========================================

CREATE TABLE viagens (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    destino VARCHAR(255) NOT NULL,
    data_inicio DATE NOT NULL,
    data_fim DATE NOT NULL,
    quantidade_pessoas INT NOT NULL DEFAULT 1,
    preferencias JSON,

    status ENUM(
        'PLANEJADA',
        'ROTEIRO_GERADO',
        'CANCELADA'
    ) NOT NULL DEFAULT 'PLANEJADA',

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_viagens_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE RESTRICT,

    CONSTRAINT chk_viagens_periodo
        CHECK (data_fim >= data_inicio),

    CONSTRAINT chk_viagens_pessoas
        CHECK (quantidade_pessoas >= 1)
);


-- =========================================
-- ROTEIROS
-- =========================================

CREATE TABLE roteiro (
    id INT PRIMARY KEY AUTO_INCREMENT,
    viagem_id INT NOT NULL UNIQUE,
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    modelo_ia VARCHAR(100) NOT NULL,

    gerado_em TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_roteiro_viagem
        FOREIGN KEY (viagem_id)
        REFERENCES viagens(id)
        ON DELETE CASCADE
);


-- =========================================
-- ATIVIDADES
-- =========================================

CREATE TABLE atividades (
    id INT PRIMARY KEY AUTO_INCREMENT,
    roteiro_id INT NOT NULL,
    titulo VARCHAR(255) NOT NULL,
    descricao TEXT,
    local VARCHAR(255) NOT NULL,
    data_atividade DATE NOT NULL,
    hora_inicio TIME,
    hora_fim TIME,
    ordem INT NOT NULL DEFAULT 0,
    custo_estimado DECIMAL(12,2),

    origem ENUM(
        'IA',
        'USUARIO'
    ) NOT NULL,

    personalizada BOOLEAN NOT NULL DEFAULT FALSE,

    status ENUM(
        'PENDENTE',
        'CONCLUIDA',
        'CANCELADA'
    ) NOT NULL DEFAULT 'PENDENTE',

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_atividades_roteiro
        FOREIGN KEY (roteiro_id)
        REFERENCES roteiro(id)
        ON DELETE CASCADE,

    CONSTRAINT chk_atividades_custo
        CHECK (custo_estimado >= 0),

    CONSTRAINT chk_atividades_ordem
        CHECK (ordem >= 0),

    CONSTRAINT chk_atividades_horas
        CHECK (
            (hora_inicio IS NULL OR
                hora_inicio BETWEEN '00:00:00' AND '23:59:59')
            AND
            (hora_fim IS NULL OR
                hora_fim BETWEEN '00:00:00' AND '23:59:59')
            AND
            (hora_inicio IS NULL OR
                hora_fim IS NULL OR
                hora_fim > hora_inicio)
        ),

    INDEX idx_atividades_roteiro_data_ordem (
        roteiro_id,
        data_atividade,
        ordem
    )
);


-- =========================================
-- ORÇAMENTOS
-- =========================================

CREATE TABLE orcamentos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    viagem_id INT NOT NULL UNIQUE,
    valor_planejado DECIMAL(12,2) NOT NULL,
    moeda CHAR(3) NOT NULL DEFAULT 'BRL',

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_orcamentos_viagem
        FOREIGN KEY (viagem_id)
        REFERENCES viagens(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_orcamentos_valor
        CHECK (valor_planejado > 0),

    CONSTRAINT chk_orcamentos_moeda
        CHECK (REGEXP_LIKE(moeda, '^[A-Z]{3}$', 'c'))
);


-- =========================================
-- CATEGORIAS
-- =========================================

CREATE TABLE categorias (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL UNIQUE,
    descricao VARCHAR(255),

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
);


-- =========================================
-- DESPESAS
-- =========================================

CREATE TABLE despesas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    orcamento_id INT NOT NULL,
    categoria_id INT NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    valor DECIMAL(12,2) NOT NULL,
    data_despesa DATE NOT NULL,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_despesas_orcamento
        FOREIGN KEY (orcamento_id)
        REFERENCES orcamentos(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT fk_despesas_categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categorias(id)
        ON UPDATE CASCADE
        ON DELETE RESTRICT,

    CONSTRAINT chk_despesas_valor
        CHECK (valor > 0),

    INDEX idx_despesas_orcamento_data (
        orcamento_id,
        data_despesa
    ),

    INDEX idx_despesas_orcamento_categoria (
        orcamento_id,
        categoria_id
    ),

    INDEX idx_despesas_categoria (
        categoria_id
    )
);


-- =========================================
-- GUARDA-ROUPA
-- =========================================

CREATE TABLE roupa (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT NOT NULL,
    nome VARCHAR(100) NOT NULL,
    estilo VARCHAR(50) NOT NULL,
    cor VARCHAR(50) NOT NULL,
    ocasiao VARCHAR(50) NOT NULL,
    clima VARCHAR(50) NOT NULL,

    CONSTRAINT fk_roupa_usuario
        FOREIGN KEY (usuario_id)
        REFERENCES usuarios(id)
        ON DELETE RESTRICT
);


-- =========================================
-- MALAS
-- =========================================

CREATE TABLE malas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    viagem_id INT NOT NULL UNIQUE,
    titulo VARCHAR(100) NOT NULL,
    descricao TEXT,
    modelo_ia VARCHAR(100) NOT NULL,

    gerado_em TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_malas_viagem
        FOREIGN KEY (viagem_id)
        REFERENCES viagens(id)
        ON DELETE CASCADE
);


-- =========================================
-- ITENS DA MALA
-- =========================================

CREATE TABLE itens_mala (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mala_id INT NOT NULL,
    roupa_id INT,
    nome VARCHAR(100) NOT NULL,
    categoria VARCHAR(50) NOT NULL,
    quantidade INT NOT NULL DEFAULT 1,
    quantidade_guardada INT NOT NULL DEFAULT 0,
    justificativa TEXT,

    origem ENUM(
        'IA',
        'USUARIO'
    ) NOT NULL,

    personalizada BOOLEAN NOT NULL DEFAULT FALSE,

    created_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP NOT NULL
        DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_itens_mala
        FOREIGN KEY (mala_id)
        REFERENCES malas(id)
        ON DELETE CASCADE,

    CONSTRAINT fk_itens_roupa
        FOREIGN KEY (roupa_id)
        REFERENCES roupa(id)
        ON DELETE SET NULL,

    CONSTRAINT chk_itens_quantidade
        CHECK (quantidade >= 1),

    CONSTRAINT chk_itens_quantidade_guardada
        CHECK (
            quantidade_guardada >= 0
            AND quantidade_guardada <= quantidade
        )
);