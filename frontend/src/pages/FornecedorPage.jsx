import { useEffect, useState } from 'react';
import { api } from '../api';

const vazio = { nome: '', cnpj: '', endereco: '', telefone: '', email: '', contato: '' };

// máscaras simples
function mascaraCnpj(v) {
  return v
    .replace(/\D/g, '')
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

function mascaraTelefone(v) {
  const d = v.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 10) return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{4})(\d)/, '$1-$2');
  return d.replace(/^(\d{2})(\d)/, '($1) $2').replace(/(\d{5})(\d)/, '$1-$2');
}

function validar(f) {
  const erros = {};
  if (!f.nome.trim()) erros.nome = 'Informe o nome da empresa';
  if (f.cnpj.replace(/\D/g, '').length !== 14) erros.cnpj = 'CNPJ deve ter 14 dígitos';
  if (!f.endereco.trim()) erros.endereco = 'Informe o endereço';
  const tel = f.telefone.replace(/\D/g, '').length;
  if (tel < 10 || tel > 11) erros.telefone = 'Telefone inválido';
  if (!/^\S+@\S+\.\S+$/.test(f.email)) erros.email = 'E-mail inválido';
  if (!f.contato.trim()) erros.contato = 'Informe o contato principal';
  return erros;
}

function FornecedorPage() {
  const [fornecedores, setFornecedores] = useState([]);
  const [form, setForm] = useState(vazio);
  const [editandoId, setEditandoId] = useState(null);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);

  async function carregar() {
    const r = await api('/fornecedores');
    if (r.ok) setFornecedores(r.dados);
  }

  useEffect(() => {
    carregar();
  }, []);

  function alterar(e) {
    let { name, value } = e.target;
    if (name === 'cnpj') value = mascaraCnpj(value);
    if (name === 'telefone') value = mascaraTelefone(value);
    setForm({ ...form, [name]: value });
  }

  async function salvar(e) {
    e.preventDefault();
    setMensagem(null);

    const errosForm = validar(form);
    setErros(errosForm);
    if (Object.keys(errosForm).length > 0) return;

    const r = editandoId
      ? await api('/fornecedores/' + editandoId, 'PUT', form)
      : await api('/fornecedores', 'POST', form);

    setMensagem({ tipo: r.ok ? 'sucesso' : 'erro', texto: r.dados.mensagem });
    if (r.dados.erros) setErros(r.dados.erros);
    if (r.ok) {
      cancelar();
      carregar();
    }
  }

  function editar(f) {
    setForm({ nome: f.nome, cnpj: f.cnpj, endereco: f.endereco, telefone: f.telefone, email: f.email, contato: f.contato });
    setEditandoId(f.id);
    setErros({});
    setMensagem(null);
  }

  function cancelar() {
    setForm(vazio);
    setEditandoId(null);
    setErros({});
  }

  async function excluir(f) {
    if (!confirm('Excluir o fornecedor ' + f.nome + '?')) return;
    const r = await api('/fornecedores/' + f.id, 'DELETE');
    setMensagem({ tipo: r.ok ? 'sucesso' : 'erro', texto: r.dados.mensagem });
    carregar();
  }

  return (
    <div>
      <h2>{editandoId ? 'Editar Fornecedor' : 'Cadastro de Fornecedor'}</h2>

      {mensagem && <div className={'mensagem ' + mensagem.tipo}>{mensagem.texto}</div>}

      <form onSubmit={salvar} className="formulario" noValidate>
        <label>
          Nome da Empresa *
          <input name="nome" value={form.nome} onChange={alterar} placeholder="Insira o nome da empresa" />
          {erros.nome && <span className="erro">{erros.nome}</span>}
        </label>

        <label>
          CNPJ *
          <input name="cnpj" value={form.cnpj} onChange={alterar} placeholder="00.000.000/0000-00" />
          {erros.cnpj && <span className="erro">{erros.cnpj}</span>}
        </label>

        <label className="largo">
          Endereço *
          <textarea name="endereco" value={form.endereco} onChange={alterar} placeholder="Insira o endereço completo da empresa" />
          {erros.endereco && <span className="erro">{erros.endereco}</span>}
        </label>

        <label>
          Telefone *
          <input name="telefone" value={form.telefone} onChange={alterar} placeholder="(00) 0000-0000" />
          {erros.telefone && <span className="erro">{erros.telefone}</span>}
        </label>

        <label>
          E-mail *
          <input name="email" type="email" value={form.email} onChange={alterar} placeholder="exemplo@fornecedor.com" />
          {erros.email && <span className="erro">{erros.email}</span>}
        </label>

        <label>
          Contato Principal *
          <input name="contato" value={form.contato} onChange={alterar} placeholder="Nome do contato principal" />
          {erros.contato && <span className="erro">{erros.contato}</span>}
        </label>

        <div className="botoes largo">
          <button type="submit">{editandoId ? 'Salvar' : 'Cadastrar'}</button>
          {editandoId && (
            <button type="button" className="secundario" onClick={cancelar}>
              Cancelar
            </button>
          )}
        </div>
      </form>

      <h3>Fornecedores cadastrados</h3>
      {fornecedores.length === 0 ? (
        <p>Nenhum fornecedor cadastrado.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Nome</th>
              <th>CNPJ</th>
              <th>Telefone</th>
              <th>E-mail</th>
              <th>Contato</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {fornecedores.map((f) => (
              <tr key={f.id}>
                <td>{f.nome}</td>
                <td>{f.cnpj}</td>
                <td>{f.telefone}</td>
                <td>{f.email}</td>
                <td>{f.contato}</td>
                <td className="acoes">
                  <button className="secundario" onClick={() => editar(f)}>Editar</button>
                  <button className="perigo" onClick={() => excluir(f)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default FornecedorPage;
