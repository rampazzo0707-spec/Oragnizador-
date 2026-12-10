const quem = document.getElementById('quem');

function tokenCsrf() {
  const par = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN='));
  return par ? decodeURIComponent(par.split('=')[1]) : '';
}

fetch('/api/eu')
  .then(r => r.json())
  .then(d => {
    quem.textContent = 'Logado como ' + d.email;
    // Só esconde o link na tela. Quem protege a área de verdade é o servidor.
    if (d.papeis.includes('ROLE_ADMIN')) {
      document.getElementById('admin').hidden = false;
    }
  })
  .catch(() => {
    quem.textContent = 'Não foi possível carregar a sessão.';
  });

// Sair: POST com token CSRF; o servidor encerra a sessão e apaga os cookies
document.getElementById('sair').addEventListener('click', async () => {
  try {
    const resposta = await fetch('/logout', { method: 'POST', headers: { 'X-XSRF-TOKEN': tokenCsrf() } });
    if (resposta.ok) {
      location.replace('/login.html?saiu');
      return;
    }
  } catch (e) { /* cai na mensagem abaixo */ }
  quem.textContent = 'Não foi possível sair. Recarregue a página e tente de novo.';
});

// Voltar pelo histórico pode mostrar uma página guardada de uma sessão encerrada
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
