const API_URL = 'http://localhost:3000';

// função auxiliar para chamar o backend
// devolve { ok, status, dados }
export async function api(caminho, metodo = 'GET', corpo) {
  const opcoes = { method: metodo, headers: {} };
  if (corpo) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }

  try {
    const resposta = await fetch(API_URL + caminho, opcoes);
    const dados = await resposta.json();
    return { ok: resposta.ok, status: resposta.status, dados };
  } catch {
    return { ok: false, status: 0, dados: { mensagem: 'Não foi possível conectar ao servidor' } };
  }
}
