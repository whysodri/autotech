
CREATE DATABASE IF NOT EXISTS autotech
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE autotech;

-- 1. CLIENTES
CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    telefone VARCHAR(20),
    email VARCHAR(100),
    endereco VARCHAR(255),
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 2. VEICULOS
CREATE TABLE IF NOT EXISTS veiculos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    marca VARCHAR(50) NOT NULL,
    modelo VARCHAR(100) NOT NULL,
    ano INT,
    placa VARCHAR(10) NOT NULL UNIQUE,
    cor VARCHAR(30),
    quilometragem INT,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_veiculos_clientes
    FOREIGN KEY (cliente_id)
    REFERENCES clientes(id)
    ON DELETE RESTRICT
    ON UPDATE CASCADE
);

-- 3. FUNCIONARIOS
CREATE TABLE IF NOT EXISTS funcionarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) UNIQUE,
    telefone VARCHAR(20),
    email VARCHAR(100),
    cargo VARCHAR(50) NOT NULL,
    salario DECIMAL(10,2),
    data_admissao DATE,
    ativo BOOLEAN DEFAULT TRUE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 4. ORDENS DE SERVICO
CREATE TABLE IF NOT EXISTS ordens_servico (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    veiculo_id INT NOT NULL,
    funcionario_id INT,
    descricao_problema TEXT NOT NULL,
    diagnostico TEXT,
    status ENUM(
        'aberta',
        'em_andamento',
        'aguardando_pecas',
        'finalizada',
        'cancelada'
    ) DEFAULT 'aberta',
    valor_mao_obra DECIMAL(10,2) DEFAULT 0.00,
    valor_pecas DECIMAL(10,2) DEFAULT 0.00,
    data_abertura DATETIME DEFAULT CURRENT_TIMESTAMP,
    data_finalizacao DATETIME,

    CONSTRAINT fk_os_clientes
        FOREIGN KEY (cliente_id) REFERENCES clientes(id),

    CONSTRAINT fk_os_veiculos
        FOREIGN KEY (veiculo_id) REFERENCES veiculos(id),

    CONSTRAINT fk_os_funcionarios
        FOREIGN KEY (funcionario_id) REFERENCES funcionarios(id)
);

-- 5. SERVICOS
CREATE TABLE IF NOT EXISTS servicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    preco DECIMAL(10,2) NOT NULL,
    tempo_estimado INT,
    ativo BOOLEAN DEFAULT TRUE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- 6. ITENS DAS ORDENS DE SERVICO
CREATE TABLE IF NOT EXISTS ordem_servico_itens (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ordem_servico_id INT NOT NULL,
    servico_id INT NOT NULL,
    quantidade INT DEFAULT 1,
    preco_unitario DECIMAL(10,2) NOT NULL,

    CONSTRAINT fk_itens_ordem
        FOREIGN KEY (ordem_servico_id)
        REFERENCES ordens_servico(id),

    CONSTRAINT fk_itens_servico
        FOREIGN KEY (servico_id)
        REFERENCES servicos(id),

    CONSTRAINT chk_quantidade
        CHECK (quantidade > 0)
);

-- 7. ESTOQUE
CREATE TABLE IF NOT EXISTS estoque (
    id INT AUTO_INCREMENT PRIMARY KEY,
    codigo VARCHAR(30) NOT NULL UNIQUE,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT,
    quantidade INT DEFAULT 0,
    estoque_minimo INT DEFAULT 5,
    custo DECIMAL(10,2) NOT NULL,
    preco_venda DECIMAL(10,2) NOT NULL,
    ativo BOOLEAN DEFAULT TRUE,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT chk_quantidade_estoque
        CHECK (quantidade >= 0),

    CONSTRAINT chk_estoque_minimo
        CHECK (estoque_minimo >= 0),

    CONSTRAINT chk_custo
        CHECK (custo >= 0),

    CONSTRAINT chk_preco_venda
        CHECK (preco_venda >= 0)
);

-- 8. MOVIMENTACOES DE ESTOQUE
CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
    id INT AUTO_INCREMENT PRIMARY KEY,
    estoque_id INT NOT NULL,
    funcionario_id INT,
    ordem_servico_id INT,
    tipo ENUM('entrada', 'saida', 'ajuste') NOT NULL,
    quantidade INT NOT NULL,
    motivo VARCHAR(255),
    data_movimentacao DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_mov_estoque
        FOREIGN KEY (estoque_id)
        REFERENCES estoque(id),

    CONSTRAINT fk_mov_funcionario
        FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id),

    CONSTRAINT fk_mov_ordem
        FOREIGN KEY (ordem_servico_id)
        REFERENCES ordens_servico(id),

    CONSTRAINT chk_mov_quantidade
        CHECK (quantidade > 0)
);

-- 9. FINANCEIRO
CREATE TABLE IF NOT EXISTS financeiro (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ordem_servico_id INT,
    funcionario_id INT,
    tipo ENUM('receita', 'despesa') NOT NULL,
    categoria VARCHAR(100) NOT NULL,
    descricao VARCHAR(255),
    valor DECIMAL(10,2) NOT NULL,
    forma_pagamento ENUM(
        'dinheiro',
        'pix',
        'cartao_credito',
        'cartao_debito',
        'transferencia',
        'outro'
    ),
    status ENUM('pendente', 'pago', 'cancelado')
        DEFAULT 'pendente',
    data_vencimento DATE,
    data_pagamento DATETIME,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_financeiro_ordem
        FOREIGN KEY (ordem_servico_id)
        REFERENCES ordens_servico(id),

    CONSTRAINT fk_financeiro_funcionario
        FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id),

    CONSTRAINT chk_financeiro_valor
        CHECK (valor >= 0)
);

-- 10. AGENDAMENTOS
CREATE TABLE IF NOT EXISTS agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    cliente_id INT NOT NULL,
    veiculo_id INT NOT NULL,
    funcionario_id INT,
    data_hora DATETIME NOT NULL,
    descricao VARCHAR(255),
    status ENUM(
        'agendado',
        'confirmado',
        'em_atendimento',
        'concluido',
        'cancelado'
    ) DEFAULT 'agendado',
    observacoes TEXT,
    data_cadastro DATETIME DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_agendamento_cliente
        FOREIGN KEY (cliente_id)
        REFERENCES clientes(id),

    CONSTRAINT fk_agendamento_veiculo
        FOREIGN KEY (veiculo_id)
        REFERENCES veiculos(id),

    CONSTRAINT fk_agendamento_funcionario
        FOREIGN KEY (funcionario_id)
        REFERENCES funcionarios(id)
);
