import { useState } from 'react';
import FornecedorPage from './pages/FornecedorPage';
import ProdutoPage from './pages/ProdutoPage';
import AssociacaoPage from './pages/AssociacaoPage';

function App() {
  const [pagina, setPagina] = useState('produtos');

  return (
    <div>
      <header className="topo">
        <h1>Controle de Estoque</h1>
        <nav>
          <button className={pagina === 'produtos' ? 'ativo' : ''} onClick={() => setPagina('produtos')}>
            Produtos
          </button>
          <button className={pagina === 'fornecedores' ? 'ativo' : ''} onClick={() => setPagina('fornecedores')}>
            Fornecedores
          </button>
          <button className={pagina === 'associacao' ? 'ativo' : ''} onClick={() => setPagina('associacao')}>
            Associação
          </button>
        </nav>
      </header>

      <main className="conteudo">
        {pagina === 'produtos' && <ProdutoPage />}
        {pagina === 'fornecedores' && <FornecedorPage />}
        {pagina === 'associacao' && <AssociacaoPage />}
      </main>
    </div>
  );
}

export default App;
