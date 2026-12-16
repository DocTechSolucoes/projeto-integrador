// Banco SQLite usando o módulo nativo do Node (node:sqlite)
const { DatabaseSync } = require('node:sqlite');

const db = new DatabaseSync('estoque.db');

db.exec(`
  CREATE TABLE IF NOT EXISTS fornecedores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cnpj TEXT NOT NULL UNIQUE,
    endereco TEXT NOT NULL,
    telefone TEXT NOT NULL,
    email TEXT NOT NULL,
    contato TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    codigo_barras TEXT UNIQUE,
    descricao TEXT NOT NULL,
    preco REAL,
    quantidade INTEGER,
    categoria TEXT NOT NULL,
    data_validade TEXT,
    imagem TEXT
  );

  CREATE TABLE IF NOT EXISTS produto_fornecedor (
    produto_id INTEGER NOT NULL,
    fornecedor_id INTEGER NOT NULL,
    PRIMARY KEY (produto_id, fornecedor_id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id) ON DELETE CASCADE,
    FOREIGN KEY (fornecedor_id) REFERENCES fornecedores(id) ON DELETE CASCADE
  );
`);

db.exec('PRAGMA foreign_keys = ON');

// dados de exemplo para o banco não começar vazio
const total = db.prepare('SELECT COUNT(*) AS qtd FROM fornecedores').get().qtd;
if (total === 0) {
  db.exec(`
    INSERT INTO fornecedores (nome, cnpj, endereco, telefone, email, contato) VALUES
      ('Atacado Central', '11.222.333/0001-81', 'Av. Brasil, 500 - Centro', '(61) 3333-4444', 'vendas@atacadocentral.com', 'Carlos'),
      ('Distribuidora Boa Compra', '22.333.444/0001-92', 'Rua das Flores, 120 - Asa Sul', '(61) 98888-7777', 'contato@boacompra.com', 'Ana');

    INSERT INTO produtos (nome, codigo_barras, descricao, preco, quantidade, categoria, data_validade) VALUES
      ('Arroz 5kg', '7891000100103', 'Arroz branco tipo 1', 27.90, 40, 'Alimentos', '2027-06-30'),
      ('Fone de Ouvido', '7892000200204', 'Fone de ouvido com fio P2', 49.90, 15, 'Eletrônicos', NULL);

    INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (1, 1), (1, 2), (2, 2);
  `);
}

module.exports = db;
