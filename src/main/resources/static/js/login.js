const aviso = document.getElementById('aviso');
const parametros = new URLSearchParams(location.search);

// Mensagens fixas: não revelam se o e-mail existe ou se só a senha está errada
if (parametros.has('erro')) {
  aviso.textContent = 'E-mail ou senha inválidos.';
  aviso.className = 'aviso erro';
  aviso.hidden = false;
} else if (parametros.has('senha')) {
  aviso.textContent = 'Senha alterada. Entre com a nova senha.';
  aviso.className = 'aviso ok';
  aviso.hidden = false;
} else if (parametros.has('saiu')) {
  aviso.textContent = 'Você saiu da conta.';
  aviso.className = 'aviso ok';
  aviso.hidden = false;
}

// O Spring guarda o token CSRF num cookie; o formulário precisa devolvê-lo
function tokenCsrf() {
  const par = document.cookie.split('; ').find(c => c.startsWith('XSRF-TOKEN='));
  return par ? decodeURIComponent(par.split('=')[1]) : '';
}
document.getElementById('csrf').value = tokenCsrf();

// Olhinho: alterna o campo entre senha oculta e visível
const campoSenha = document.getElementById('password');
const olho = document.getElementById('olho');
olho.addEventListener('click', () => {
  const mostrar = campoSenha.type === 'password';
  campoSenha.type = mostrar ? 'text' : 'password';
  olho.setAttribute('aria-pressed', String(mostrar));
  olho.setAttribute('aria-label', mostrar ? 'Ocultar senha' : 'Mostrar senha');
  document.getElementById('icone-olho').hidden = mostrar;
  document.getElementById('icone-olho-riscado').hidden = !mostrar;
});

// Voltar pelo histórico pode mostrar a página guardada: recarrega para pegar um token novo
window.addEventListener('pageshow', e => { if (e.persisted) location.reload(); });
