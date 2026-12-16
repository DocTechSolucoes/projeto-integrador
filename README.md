FACULDADE GRAN (https://faculdade.grancursosonline.com.br/)

Projeto Disciplina Projeto Integrador

# Sistema de Controle de Estoque

Cadastro de produtos, cadastro de fornecedores e associação entre eles (muitos para muitos).

- **backend/**: Node.js + Express + SQLite (módulo `node:sqlite`, já vem com o Node 22.13 ou mais novo)
- **frontend/**: React (criado com Vite)

## Como rodar

Backend (porta 3000):

```
cd backend
npm install
npm start
```

Frontend (porta 5173), em outro terminal:

```
cd frontend
npm install
npm run dev
```

Depois é só abrir http://localhost:5173

## Rotas da API

| Método | Rota | Descrição |
|---|---|---|
| GET | /produtos | Lista os produtos |
| GET | /produtos/:id | Busca um produto |
| POST | /produtos | Cadastra um produto |
| PUT | /produtos/:id | Atualiza um produto |
| DELETE | /produtos/:id | Exclui um produto |
| GET | /fornecedores | Lista os fornecedores |
| GET | /fornecedores/:id | Busca um fornecedor |
| POST | /fornecedores | Cadastra um fornecedor |
| PUT | /fornecedores/:id | Atualiza um fornecedor |
| DELETE | /fornecedores/:id | Exclui um fornecedor |
| GET | /produtos/:produtoId/fornecedores | Fornecedores de um produto |
| GET | /fornecedores/:fornecedorId/produtos | Produtos de um fornecedor |
| POST | /associacoes | Associa (body: `{ "produtoId": 1, "fornecedorId": 1 }`) |
| DELETE | /associacoes/:produtoId/:fornecedorId | Desassocia |

Exemplo de fornecedor:

```json
{
  "nome": "Distribuidora Exemplo",
  "cnpj": "12.345.678/0001-90",
  "endereco": "Rua A, 100 - Centro",
  "telefone": "(61) 3333-4444",
  "email": "contato@exemplo.com",
  "contato": "Maria"
}
```

Exemplo de produto:

```json
{
  "nome": "Arroz 5kg",
  "codigo_barras": "7891234567890",
  "descricao": "Arroz branco tipo 1",
  "preco": 25.9,
  "quantidade": 40,
  "categoria": "Alimentos",
  "data_validade": "2027-06-30"
}
```
