const API = '/admin/tarefas';
const ROTULOS = { PENDENTE: 'Pendente', EM_ANDAMENTO: 'Em andamento', CONCLUIDA: 'Concluída' };

const campoTitulo = document.getElementById('titulo');
const campoDescricao = document.getElementById('descricao');
const campoPrazo = document.getElementById('prazo');
const botao = document.getElementById('criar');
const mensagem = document.getElementById('mensagem');
const lista = document.getElementById('lista');
const vazio = document.getElementById('vazio');

function mostrar(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = tipo || '';
}

// O Spring guarda o token CSRF num cookie; precisamos devolvê-lo num cabeçalho
// em toda requisição que altera dados (POST, PUT, DELETE).
function tokenCsrf() {
  const par = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN='));
  return par ? decodeURIComponent(par.split('=')[1]) : '';
}

function chamar(metodo, url, corpo) {
  const opcoes = { method: metodo, headers: { 'X-XSRF-TOKEN': tokenCsrf() } };
  if (corpo) {
    opcoes.headers['Content-Type'] = 'application/json';
    opcoes.body = JSON.stringify(corpo);
  }
  return fetch(url, opcoes);
}

// Traduz a resposta de erro em uma mensagem legível
async function erroDa(resposta) {
  if (resposta.status === 400) return await resposta.text();
  if (resposta.status === 403) return 'Acesso negado. Entre novamente como admin.';
  return 'Não foi possível concluir a operação.';
}

function formatarData(iso) {
  const [ano, mes, dia] = iso.split('-');
  return dia + '/' + mes + '/' + ano;
}

async function carregar() {
  try {
    const resposta = await fetch(API);
    if (!resposta.ok) throw new Error();
    desenhar(await resposta.json());
  } catch (e) {
    mostrar('Não foi possível carregar as tarefas.', 'erro');
  }
}

function desenhar(tarefas) {
  lista.replaceChildren();
  vazio.hidden = tarefas.length > 0;
  tarefas.forEach(t => {
    const item = document.createElement('li');

    const dados = document.createElement('div');
    const titulo = document.createElement('div');
    titulo.className = 'nome';
    titulo.textContent = t.titulo;
    dados.append(titulo);
    if (t.descricao) {
      const d = document.createElement('div');
      d.className = 'detalhe';
      d.textContent = t.descricao;
      dados.append(d);
    }
    if (t.prazo) {
      const p = document.createElement('div');
      p.className = 'detalhe';
      p.textContent = 'Prazo: ' + formatarData(t.prazo);
      dados.append(p);
    }

    const acoes = document.createElement('div');
    acoes.className = 'acoes';

    const status = document.createElement('select');
    status.setAttribute('aria-label', 'Status da tarefa');
    Object.entries(ROTULOS).forEach(([valor, rotulo]) => {
      const opcao = document.createElement('option');
      opcao.value = valor;
      opcao.textContent = rotulo;
      opcao.selected = valor === t.status;
      status.append(opcao);
    });
    status.addEventListener('change', () => mudarStatus(t, status.value));

    const excluir = document.createElement('button');
    excluir.className = 'excluir';
    excluir.type = 'button';
    excluir.textContent = 'Excluir';
    excluir.addEventListener('click', () => excluirTarefa(t.id));

    acoes.append(status, excluir);
    item.append(dados, acoes);
    lista.append(item);
  });
}

async function criar() {
  const titulo = campoTitulo.value.trim();
  if (!titulo) {
    mostrar('Informe o título da tarefa.', 'erro');
    return;
  }
  botao.disabled = true;
  try {
    const resposta = await chamar('POST', API, {
      titulo,
      descricao: campoDescricao.value.trim() || null,
      status: 'PENDENTE',
      prazo: campoPrazo.value || null
    });
    if (resposta.status === 201) {
      campoTitulo.value = '';
      campoDescricao.value = '';
      campoPrazo.value = '';
      campoTitulo.focus();
      mostrar('Tarefa criada.', 'ok');
      await carregar();
    } else {
      mostrar(await erroDa(resposta), 'erro');
    }
  } catch (e) {
    mostrar('Não foi possível falar com o servidor.', 'erro');
  } finally {
    botao.disabled = false;
  }
}

async function mudarStatus(tarefa, novoStatus) {
  try {
    const resposta = await chamar('PUT', API + '/' + tarefa.id, {
      titulo: tarefa.titulo,
      descricao: tarefa.descricao,
      status: novoStatus,
      prazo: tarefa.prazo
    });
    if (resposta.ok) {
      mostrar('Status atualizado.', 'ok');
    } else {
      mostrar(await erroDa(resposta), 'erro');
    }
  } catch (e) {
    mostrar('Não foi possível falar com o servidor.', 'erro');
  }
  await carregar();
}

async function excluirTarefa(id) {
  try {
    const resposta = await chamar('DELETE', API + '/' + id);
    if (resposta.status === 204) {
      mostrar('Tarefa excluída.', 'ok');
    } else {
      mostrar(await erroDa(resposta), 'erro');
    }
  } catch (e) {
    mostrar('Não foi possível falar com o servidor.', 'erro');
  }
  await carregar();
}

botao.addEventListener('click', criar);
campoTitulo.addEventListener('keydown', e => { if (e.key === 'Enter') criar(); });

carregar();

// Voltar pelo histórico pode mostrar uma página guardada de uma sessão encerrada
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
