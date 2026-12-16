const express = require('express');
const cors = require('cors');

const produtoController = require('./controllers/produtoController');
const fornecedorController = require('./controllers/fornecedorController');
const associacaoController = require('./controllers/associacaoController');

const app = express();
app.use(cors());
app.use(express.json({ limit: '5mb' })); // limite maior por causa da imagem em base64

app.get('/', (req, res) => {
  res.send('API do Controle de Estoque funcionando!');
});

// Produtos
app.get('/produtos', produtoController.listar);
app.get('/produtos/:id', produtoController.buscar);
app.post('/produtos', produtoController.criar);
app.put('/produtos/:id', produtoController.atualizar);
app.delete('/produtos/:id', produtoController.excluir);

// Fornecedores
app.get('/fornecedores', fornecedorController.listar);
app.get('/fornecedores/:id', fornecedorController.buscar);
app.post('/fornecedores', fornecedorController.criar);
app.put('/fornecedores/:id', fornecedorController.atualizar);
app.delete('/fornecedores/:id', fornecedorController.excluir);

// Associação produto x fornecedor
app.get('/produtos/:produtoId/fornecedores', associacaoController.fornecedoresDoProduto);
app.get('/fornecedores/:fornecedorId/produtos', associacaoController.produtosDoFornecedor);
app.post('/associacoes', associacaoController.associar);
app.delete('/associacoes/:produtoId/:fornecedorId', associacaoController.desassociar);

// na nuvem a porta vem da variável de ambiente PORT
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor rodando em http://localhost:${PORT}/`);
});
