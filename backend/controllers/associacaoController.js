const db = require('../database');

// fornecedores de um produto
function fornecedoresDoProduto(req, res) {
  const lista = db
    .prepare(`SELECT f.* FROM fornecedores f
              JOIN produto_fornecedor pf ON pf.fornecedor_id = f.id
              WHERE pf.produto_id = ? ORDER BY f.nome`)
    .all(req.params.produtoId);
  res.json(lista);
}

// produtos de um fornecedor
function produtosDoFornecedor(req, res) {
  const lista = db
    .prepare(`SELECT p.* FROM produtos p
              JOIN produto_fornecedor pf ON pf.produto_id = p.id
              WHERE pf.fornecedor_id = ? ORDER BY p.nome`)
    .all(req.params.fornecedorId);
  res.json(lista);
}

function associar(req, res) {
  const { produtoId, fornecedorId } = req.body;

  if (!produtoId || !fornecedorId) {
    return res.status(400).json({ mensagem: 'Selecione o produto e o fornecedor' });
  }

  const produto = db.prepare('SELECT id FROM produtos WHERE id = ?').get(produtoId);
  const fornecedor = db.prepare('SELECT id FROM fornecedores WHERE id = ?').get(fornecedorId);
  if (!produto || !fornecedor) {
    return res.status(404).json({ mensagem: 'Produto ou fornecedor não encontrado' });
  }

  const jaExiste = db
    .prepare('SELECT 1 FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?')
    .get(produtoId, fornecedorId);
  if (jaExiste) {
    return res.status(409).json({ mensagem: 'Fornecedor já está associado a este produto!' });
  }

  db.prepare('INSERT INTO produto_fornecedor (produto_id, fornecedor_id) VALUES (?, ?)').run(produtoId, fornecedorId);
  res.status(201).json({ mensagem: 'Fornecedor associado com sucesso ao produto!' });
}

function desassociar(req, res) {
  const { produtoId, fornecedorId } = req.params;
  const result = db
    .prepare('DELETE FROM produto_fornecedor WHERE produto_id = ? AND fornecedor_id = ?')
    .run(produtoId, fornecedorId);

  if (result.changes === 0) return res.status(404).json({ mensagem: 'Associação não encontrada' });
  res.json({ mensagem: 'Fornecedor desassociado com sucesso!' });
}

module.exports = { fornecedoresDoProduto, produtosDoFornecedor, associar, desassociar };
