const ICONE_OLHO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>';
const ICONE_OLHO_RISCADO = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-7 0-11-7-11-7a18.5 18.5 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a18.5 18.5 0 0 1-2.16 3.19M14.12 14.12a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>';

const formulario = document.getElementById('formulario');
const botao = document.getElementById('trocar');
const mensagem = document.getElementById('mensagem');

function mostrar(texto, tipo) {
  mensagem.textContent = texto;
  mensagem.className = 'aviso ' + (tipo || '');
}

function tokenCsrf() {
  const par = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN='));
  return par ? decodeURIComponent(par.split('=')[1]) : '';
}

// Olhinho em cada campo de senha
document.querySelectorAll('.olho').forEach(olho => {
  const campo = document.getElementById(olho.dataset.alvo);
  olho.innerHTML = ICONE_OLHO;
  olho.addEventListener('click', () => {
    const mostrarSenha = campo.type === 'password';
    campo.type = mostrarSenha ? 'text' : 'password';
    olho.innerHTML = mostrarSenha ? ICONE_OLHO_RISCADO : ICONE_OLHO;
    olho.setAttribute('aria-pressed', String(mostrarSenha));
    olho.setAttribute('aria-label', mostrarSenha ? 'Ocultar senha' : 'Mostrar senha');
  });
});

formulario.addEventListener('submit', async e => {
  e.preventDefault();
  // senhas não passam por trim: espaços fazem parte delas
  const senhaAtual = document.getElementById('atual').value;
  const novaSenha = document.getElementById('nova').value;
  const confirmacao = document.getElementById('confirmacao').value;

  if (!senhaAtual || !novaSenha) {
    mostrar('Preencha todos os campos.', 'erro');
    return;
  }
  if (novaSenha !== confirmacao) {
    mostrar('A confirmação não confere com a nova senha.', 'erro');
    return;
  }

  botao.disabled = true;
  try {
    const resposta = await fetch('/api/senha', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-XSRF-TOKEN': tokenCsrf() },
      body: JSON.stringify({ senhaAtual, novaSenha })
    });
    if (resposta.status === 204) {
      location.replace('/login.html?senha');
      return;
    }
    if (resposta.status === 400) {
      mostrar(await resposta.text(), 'erro');
    } else if (resposta.status === 403) {
      mostrar('Sessão expirada. Entre novamente.', 'erro');
    } else {
      mostrar('Não foi possível trocar a senha.', 'erro');
    }
  } catch (err) {
    mostrar('Não foi possível falar com o servidor.', 'erro');
  } finally {
    botao.disabled = false;
  }
});

window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
