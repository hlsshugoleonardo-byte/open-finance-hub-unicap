(() => {
  const form = document.getElementById('login-form');
  const inputUsuario = document.getElementById('usuario');
  const inputSenha = document.getElementById('senha');
  const btnToggle = document.getElementById('toggle-senha');
  const erroUsuario = document.getElementById('erro-usuario');
  const erroSenha = document.getElementById('erro-senha');

  const params = new URLSearchParams(window.location.search);
  const msg = params.get('msg');
  if (msg === 'conta-criada') {
    VeltriaUI.toast('Conta criada com sucesso. Entre com seus dados.', 'ok');
  } else if (msg === 'senha-redefinida') {
    VeltriaUI.toast('Senha atualizada com sucesso. Faça login novamente.', 'ok');
  }

  btnToggle.addEventListener('click', () => {
    const oculta = inputSenha.type === 'password';
    inputSenha.type = oculta ? 'text' : 'password';
    btnToggle.textContent = oculta ? 'Ocultar' : 'Mostrar';
    btnToggle.setAttribute('aria-label', oculta ? 'Ocultar senha' : 'Mostrar senha');
  });

  function definirErro(input, elErro, texto) {
    elErro.textContent = texto;
    elErro.hidden = !texto;
    input.setAttribute('aria-invalid', String(Boolean(texto)));
  }

  inputUsuario.addEventListener('input', () => {
    if (inputUsuario.value.trim()) definirErro(inputUsuario, erroUsuario, '');
  });

  inputSenha.addEventListener('input', () => {
    if (inputSenha.value.length > 0) definirErro(inputSenha, erroSenha, '');
  });

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    let valido = true;

    if (!inputUsuario.value.trim()) {
      definirErro(inputUsuario, erroUsuario, 'Informe seu CPF ou e-mail.');
      valido = false;
    } else {
      definirErro(inputUsuario, erroUsuario, '');
    }

    if (!inputSenha.value) {
      definirErro(inputSenha, erroSenha, 'Digite sua senha para entrar.');
      valido = false;
    } else {
      definirErro(inputSenha, erroSenha, '');
    }

    if (!valido) {
      (erroUsuario.hidden ? inputSenha : inputUsuario).focus();
      return;
    }

    window.location.href = 'inicio.html';
  });
})();
