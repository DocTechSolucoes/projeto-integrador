import { useEffect, useState } from 'react';
import { api } from '../api';

function AssociacaoPage() {
  const [produtos, setProdutos] = useState([]);
  const [fornecedores, setFornecedores] = useState([]);

  const [produtoId, setProdutoId] = useState('');
  const [fornecedorId, setFornecedorId] = useState('');
  const [associados, setAssociados] = useState([]);
  const [mensagem, setMensagem] = useState(null);

  // consulta inversa: produtos de um fornecedor
  const [consultaFornecedorId, setConsultaFornecedorId] = useState('');
  const [produtosDoFornecedor, setProdutosDoFornecedor] = useState([]);

  useEffect(() => {
    api('/produtos').then((r) => r.ok && setProdutos(r.dados));
    api('/fornecedores').then((r) => r.ok && setFornecedores(r.dados));
  }, []);

  async function carregarAssociados(id) {
    if (!id) return setAssociados([]);
    const r = await api('/produtos/' + id + '/fornecedores');
    if (r.ok) setAssociados(r.dados);
  }

  function escolherProduto(e) {
    setProdutoId(e.target.value);
    setFornecedorId('');
    setMensagem(null);
    carregarAssociados(e.target.value);
  }

  async function associar() {
    if (!fornecedorId) {
      setMensagem({ tipo: 'erro', texto: 'Selecione um fornecedor' });
      return;
    }
    const r = await api('/associacoes', 'POST', { produtoId: Number(produtoId), fornecedorId: Number(fornecedorId) });
    setMensagem({ tipo: r.ok ? 'sucesso' : 'erro', texto: r.dados.mensagem });
    if (r.ok) setFornecedorId('');
    carregarAssociados(produtoId);
  }

  async function desassociar(f) {
    const r = await api('/associacoes/' + produtoId + '/' + f.id, 'DELETE');
    setMensagem({ tipo: r.ok ? 'sucesso' : 'erro', texto: r.dados.mensagem });
    carregarAssociados(produtoId);
  }

  async function consultarFornecedor(e) {
    const id = e.target.value;
    setConsultaFornecedorId(id);
    if (!id) return setProdutosDoFornecedor([]);
    const r = await api('/fornecedores/' + id + '/produtos');
    if (r.ok) setProdutosDoFornecedor(r.dados);
  }

  const produto = produtos.find((p) => String(p.id) === produtoId);

  return (
    <div>
      <h2>Associação de Fornecedor a Produto</h2>

      <label className="campo">
        Produto
        <select value={produtoId} onChange={escolherProduto}>
          <option value="">Selecione um produto</option>
          {produtos.map((p) => (
            <option key={p.id} value={p.id}>{p.nome}</option>
          ))}
        </select>
      </label>

      {produto && (
        <>
          <div className="detalhes">
            {produto.imagem && <img src={produto.imagem} alt={produto.nome} className="miniatura" />}
            <div className="formulario">
              <label>
                Nome do Produto
                <input value={produto.nome} readOnly />
              </label>
              <label>
                Código de Barras
                <input value={produto.codigo_barras || ''} readOnly />
              </label>
              <label className="largo">
                Descrição
                <input value={produto.descricao} readOnly />
              </label>
            </div>
          </div>

          {mensagem && <div className={'mensagem ' + mensagem.tipo}>{mensagem.texto}</div>}

          <div className="linha">
            <select value={fornecedorId} onChange={(e) => setFornecedorId(e.target.value)}>
              <option value="">Selecione um fornecedor</option>
              {fornecedores.map((f) => (
                <option key={f.id} value={f.id}>{f.nome}</option>
              ))}
            </select>
            <button onClick={associar}>Associar Fornecedor</button>
          </div>

          <h3>Fornecedores Associados</h3>
          {associados.length === 0 ? (
            <p>Nenhum fornecedor associado a este produto.</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Nome do Fornecedor</th>
                  <th>CNPJ</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {associados.map((f) => (
                  <tr key={f.id}>
                    <td>{f.nome}</td>
                    <td>{f.cnpj}</td>
                    <td className="acoes">
                      <button className="perigo" onClick={() => desassociar(f)}>Desassociar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </>
      )}

      <hr />

      <h3>Produtos por Fornecedor</h3>
      <label className="campo">
        Fornecedor
        <select value={consultaFornecedorId} onChange={consultarFornecedor}>
          <option value="">Selecione um fornecedor</option>
          {fornecedores.map((f) => (
            <option key={f.id} value={f.id}>{f.nome}</option>
          ))}
        </select>
      </label>
      {consultaFornecedorId && (
        produtosDoFornecedor.length === 0 ? (
          <p>Este fornecedor não tem produtos associados.</p>
        ) : (
          <ul>
            {produtosDoFornecedor.map((p) => (
              <li key={p.id}>{p.nome} {p.codigo_barras && '(' + p.codigo_barras + ')'}</li>
            ))}
          </ul>
        )
      )}
    </div>
  );
}

export default AssociacaoPage;
