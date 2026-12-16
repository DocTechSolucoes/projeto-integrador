import { useEffect, useState } from 'react';
import { api } from '../api';

const categorias = ['Eletrônicos', 'Alimentos', 'Vestuário', 'Limpeza', 'Papelaria'];

const vazio = {
  nome: '',
  codigo_barras: '',
  descricao: '',
  preco: '',
  quantidade: '',
  categoria: '',
  outraCategoria: '',
  data_validade: '',
  imagem: '',
};

function validar(p) {
  const erros = {};
  if (!p.nome.trim()) erros.nome = 'Informe o nome do produto';
  if (p.codigo_barras && !/^\d+$/.test(p.codigo_barras)) erros.codigo_barras = 'Use apenas números';
  if (!p.descricao.trim()) erros.descricao = 'Informe a descrição';
  if (p.preco !== '' && Number(p.preco) < 0) erros.preco = 'Preço inválido';
  if (p.quantidade !== '' && Number(p.quantidade) < 0) erros.quantidade = 'Quantidade inválida';
  if (!p.categoria) erros.categoria = 'Selecione a categoria';
  if (p.categoria === 'Outro' && !p.outraCategoria.trim()) erros.categoria = 'Informe a categoria';
  return erros;
}

function ProdutoPage() {
  const [produtos, setProdutos] = useState([]);
  const [form, setForm] = useState(vazio);
  const [editandoId, setEditandoId] = useState(null);
  const [erros, setErros] = useState({});
  const [mensagem, setMensagem] = useState(null);

  async function carregar() {
    const r = await api('/produtos');
    if (r.ok) setProdutos(r.dados);
  }

  useEffect(() => {
    carregar();
  }, []);

  function alterar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  // converte a imagem para base64 para salvar junto no banco
  function escolherImagem(e) {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    if (arquivo.size > 2 * 1024 * 1024) {
      setErros({ ...erros, imagem: 'A imagem deve ter no máximo 2 MB' });
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => setForm({ ...form, imagem: leitor.result });
    leitor.readAsDataURL(arquivo);
  }

  async function salvar(e) {
    e.preventDefault();
    setMensagem(null);

    const errosForm = validar(form);
    setErros(errosForm);
    if (Object.keys(errosForm).length > 0) return;

    const dados = { ...form, categoria: form.categoria === 'Outro' ? form.outraCategoria : form.categoria };
    delete dados.outraCategoria;

    const r = editandoId
      ? await api('/produtos/' + editandoId, 'PUT', dados)
      : await api('/produtos', 'POST', dados);

    setMensagem({ tipo: r.ok ? 'sucesso' : 'erro', texto: r.dados.mensagem });
    if (r.dados.erros) setErros(r.dados.erros);
    if (r.ok) {
      cancelar();
      carregar();
    }
  }

  function editar(p) {
    const categoriaConhecida = categorias.includes(p.categoria);
    setForm({
      nome: p.nome,
      codigo_barras: p.codigo_barras || '',
      descricao: p.descricao,
      preco: p.preco ?? '',
      quantidade: p.quantidade ?? '',
      categoria: categoriaConhecida ? p.categoria : 'Outro',
      outraCategoria: categoriaConhecida ? '' : p.categoria,
      data_validade: p.data_validade || '',
      imagem: p.imagem || '',
    });
    setEditandoId(p.id);
    setErros({});
    setMensagem(null);
  }

  function cancelar() {
    setForm(vazio);
    setEditandoId(null);
    setErros({});
    document.getElementById('imagem').value = '';
  }

  async function excluir(p) {
    if (!confirm('Excluir o produto ' + p.nome + '?')) return;
    const r = await api('/produtos/' + p.id, 'DELETE');
    setMensagem({ tipo: r.ok ? 'sucesso' : 'erro', texto: r.dados.mensagem });
    carregar();
  }

  return (
    <div>
      <h2>{editandoId ? 'Editar Produto' : 'Cadastro de Produto'}</h2>

      {mensagem && <div className={'mensagem ' + mensagem.tipo}>{mensagem.texto}</div>}

      <form onSubmit={salvar} className="formulario" noValidate>
        <label>
          Nome do Produto *
          <input name="nome" value={form.nome} onChange={alterar} placeholder="Insira o nome do produto" />
          {erros.nome && <span className="erro">{erros.nome}</span>}
        </label>

        <label>
          Código de Barras
          <input name="codigo_barras" inputMode="numeric" value={form.codigo_barras} onChange={alterar} placeholder="Insira o código de barras" />
          {erros.codigo_barras && <span className="erro">{erros.codigo_barras}</span>}
        </label>

        <label className="largo">
          Descrição *
          <textarea name="descricao" value={form.descricao} onChange={alterar} placeholder="Descreva brevemente o produto" />
          {erros.descricao && <span className="erro">{erros.descricao}</span>}
        </label>

        <label>
          Preço (R$)
          <input name="preco" type="number" min="0" step="0.01" value={form.preco} onChange={alterar} placeholder="0,00" />
          {erros.preco && <span className="erro">{erros.preco}</span>}
        </label>

        <label>
          Quantidade em Estoque
          <input name="quantidade" type="number" min="0" value={form.quantidade} onChange={alterar} placeholder="Quantidade disponível" />
          {erros.quantidade && <span className="erro">{erros.quantidade}</span>}
        </label>

        <label>
          Categoria *
          <select name="categoria" value={form.categoria} onChange={alterar}>
            <option value="">Selecione</option>
            {categorias.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
            <option value="Outro">Outro</option>
          </select>
          {form.categoria === 'Outro' && (
            <input name="outraCategoria" value={form.outraCategoria} onChange={alterar} placeholder="Qual categoria?" />
          )}
          {erros.categoria && <span className="erro">{erros.categoria}</span>}
        </label>

        <label>
          Data de Validade
          <input name="data_validade" type="date" value={form.data_validade} onChange={alterar} title="Selecione a data de validade" />
        </label>

        <label className="largo">
          Imagem do Produto
          <input id="imagem" type="file" accept="image/*" onChange={escolherImagem} />
          {erros.imagem && <span className="erro">{erros.imagem}</span>}
          {form.imagem && <img src={form.imagem} alt="Prévia" className="miniatura" />}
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

      <h3>Produtos cadastrados</h3>
      {produtos.length === 0 ? (
        <p>Nenhum produto cadastrado.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th></th>
              <th>Nome</th>
              <th>Código de Barras</th>
              <th>Categoria</th>
              <th>Preço</th>
              <th>Qtd.</th>
              <th>Validade</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {produtos.map((p) => (
              <tr key={p.id}>
                <td>{p.imagem && <img src={p.imagem} alt="" className="miniatura-tabela" />}</td>
                <td>{p.nome}</td>
                <td>{p.codigo_barras}</td>
                <td>{p.categoria}</td>
                <td>{p.preco != null ? 'R$ ' + p.preco.toFixed(2).replace('.', ',') : ''}</td>
                <td>{p.quantidade}</td>
                <td>{p.data_validade ? p.data_validade.split('-').reverse().join('/') : ''}</td>
                <td className="acoes">
                  <button className="secundario" onClick={() => editar(p)}>Editar</button>
                  <button className="perigo" onClick={() => excluir(p)}>Excluir</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default ProdutoPage;
