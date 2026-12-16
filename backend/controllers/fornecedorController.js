const db = require('../database');

function validar(f) {
  const erros = {};
  const cnpj = (f.cnpj || '').replace(/\D/g, '');
  const telefone = (f.telefone || '').replace(/\D/g, '');

  if (!f.nome || !f.nome.trim()) erros.nome = 'Informe o nome da empresa';
  if (cnpj.length !== 14) erros.cnpj = 'CNPJ deve ter 14 dígitos';
  if (!f.endereco || !f.endereco.trim()) erros.endereco = 'Informe o endereço';
  if (telefone.length < 10 || telefone.length > 11) erros.telefone = 'Telefone inválido';
  if (!/^\S+@\S+\.\S+$/.test(f.email || '')) erros.email = 'E-mail inválido';
  if (!f.contato || !f.contato.trim()) erros.contato = 'Informe o contato principal';

  return erros;
}

// deixa o CNPJ sempre no formato 00.000.000/0000-00
function formatarCnpj(cnpj) {
  const d = (cnpj || '').replace(/\D/g, '');
  return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, '$1.$2.$3/$4-$5');
}

function listar(req, res) {
  const fornecedores = db.prepare('SELECT * FROM fornecedores ORDER BY nome').all();
  res.json(fornecedores);
}

function buscar(req, res) {
  const fornecedor = db.prepare('SELECT * FROM fornecedores WHERE id = ?').get(req.params.id);
  if (!fornecedor) return res.status(404).json({ mensagem: 'Fornecedor não encontrado' });
  res.json(fornecedor);
}

function criar(req, res) {
  const f = req.body;
  const erros = validar(f);
  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Dados inválidos', erros });
  }
  f.cnpj = formatarCnpj(f.cnpj);

  const existe = db.prepare('SELECT id FROM fornecedores WHERE cnpj = ?').get(f.cnpj);
  if (existe) {
    return res.status(409).json({ mensagem: 'Fornecedor com esse CNPJ já está cadastrado!' });
  }

  const result = db
    .prepare('INSERT INTO fornecedores (nome, cnpj, endereco, telefone, email, contato) VALUES (?, ?, ?, ?, ?, ?)')
    .run(f.nome, f.cnpj, f.endereco, f.telefone, f.email, f.contato);

  res.status(201).json({ id: result.lastInsertRowid, mensagem: 'Fornecedor cadastrado com sucesso!' });
}

function atualizar(req, res) {
  const f = req.body;
  const erros = validar(f);
  if (Object.keys(erros).length > 0) {
    return res.status(400).json({ mensagem: 'Dados inválidos', erros });
  }
  f.cnpj = formatarCnpj(f.cnpj);

  const existe = db.prepare('SELECT id FROM fornecedores WHERE cnpj = ? AND id <> ?').get(f.cnpj, req.params.id);
  if (existe) {
    return res.status(409).json({ mensagem: 'Fornecedor com esse CNPJ já está cadastrado!' });
  }

  const result = db
    .prepare('UPDATE fornecedores SET nome = ?, cnpj = ?, endereco = ?, telefone = ?, email = ?, contato = ? WHERE id = ?')
    .run(f.nome, f.cnpj, f.endereco, f.telefone, f.email, f.contato, req.params.id);

  if (result.changes === 0) return res.status(404).json({ mensagem: 'Fornecedor não encontrado' });
  res.json({ mensagem: 'Fornecedor atualizado com sucesso!' });
}

function excluir(req, res) {
  const result = db.prepare('DELETE FROM fornecedores WHERE id = ?').run(req.params.id);
  if (result.changes === 0) return res.status(404).json({ mensagem: 'Fornecedor não encontrado' });
  res.json({ mensagem: 'Fornecedor excluído com sucesso!' });
}

module.exports = { listar, buscar, criar, atualizar, excluir };
