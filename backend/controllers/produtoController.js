const db = require('../database');

function validar(p) {
  const erros = {};

  if (!p.nome || !p.nome.trim()) erros.nome = 'Informe o nome do produto';
  if (p.codigo_barras && !/^\d+$/.test(p.codigo_barras)) erros.codigo_barras = 'Código de barras deve conter apenas números';
  if (!p.descricao || !p.descricao.trim()) erros.descricao = 'Informe a descrição';
  if (p.quantidade !== '' && p.quantidade != null && (isNaN(p.quantidade) || Number(p.quantidade) < 0)) {
    erros.quantidade = 'Quantidade inválida';
  }
  if (p.preco !== '' && p.preco != null && (isNaN(p.preco) || Number(p.preco) < 0)) {
    erros.preco = 'Preço inválido';
  }
  if (!p.categoria || !p.categoria.trim()) erros.categoria = 'Informe a categoria';

  return erros;
}

// transforma os valores vazios em null antes de salvar
function prepararDados(p) {
  return [
    p.nome,
    p.codigo_barras || null,
    p.descricao,
    p.preco === '' || p.preco == null ? null : Number(p.preco),
    p.quantidade === '' || p.quantidade == null ? null : Number(p.quantidade),
    p.categoria,
    p.data_validade || null,
    p.imagem || null,
  ];
}

function listar(req, res) {
  const produtos = db.prepare('SELECT * FROM produtos ORDER BY nome').all();
  res.json(produtos);
}

function buscar(req, res) {
  const produto = db.prepare('SELECT * FROM produtos WHERE id = ?').get(req.params.id);
  if (!produto) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  res.json(produto);
}

function criar(req, res) {
  const p = req.body;
  const erros = validar(p);
  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Dados inválidos', erros });
  }

  if (p.codigo_barras) {
    const existe = db.prepare('SELECT id FROM produtos WHERE codigo_barras = ?').get(p.codigo_barras);
    if (existe) {
      return res.status(409).json({ mensagem: 'Produto com este código de barras já está cadastrado!' });
    }
  }

  const result = db
    .prepare(`INSERT INTO produtos (nome, codigo_barras, descricao, preco, quantidade, categoria, data_validade, imagem)
              VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(...prepararDados(p));

  res.status(201).json({ id: result.lastInsertRowid, mensagem: 'Produto cadastrado com sucesso!' });
}

function atualizar(req, res) {
  const p = req.body;
  const erros = validar(p);
  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Dados inválidos', erros });
  }

  if (p.codigo_barras) {
    const existe = db
      .prepare('SELECT id FROM produtos WHERE codigo_barras = ? AND id <> ?')
      .get(p.codigo_barras, req.params.id);
    if (existe) {
      return res.status(409).json({ mensagem: 'Produto com este código de barras já está cadastrado!' });
    }
  }

  const result = db
    .prepare(`UPDATE produtos SET nome = ?, codigo_barras = ?, descricao = ?, preco = ?, quantidade = ?,
              categoria = ?, data_validade = ?, imagem = ? WHERE id = ?`)
    .run(...prepararDados(p), req.params.id);

  if (result.changes === 0) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  res.json({ mensagem: 'Produto atualizado com sucesso!' });
}

function excluir(req, res) {
  const result = db.prepare('DELETE FROM produtos WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ mensagem: 'Produto não encontrado' });
  res.json({ mensagem: 'Produto excluído com sucesso!' });
}

module.exports = { listar, buscar, criar, atualizar, excluir };
