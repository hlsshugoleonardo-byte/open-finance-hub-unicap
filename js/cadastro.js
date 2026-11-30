(() => {
  const form = document.getElementById('cadastro-form');
  const nome = document.getElementById('cad-nome');
  const email = document.getElementById('cad-email');
  const senha = document.getElementById('cad-senha');
  const confirmar = document.getElementById('cad-confirmar');
  const termos = document.getElementById('cad-termos');
  const btnEnviar = document.getElementById('cad-enviar');
  const btnToggle = document.getElementById('toggle-cad-senha');
  const forcaWrap = document.getElementById('forca-senha');
  const forcaTexto = document.getElementById('forca-texto');
  const itensRegras = document.querySelectorAll('.rules__item');

  const erroNome = document.getElementById('erro-nome');
  const erroEmail = document.getElementById('erro-email');
  const erroConfirmar = document.getElementById('erro-confirmar');

  const emailValido = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());

  btnToggle.addEventListener('click', () => {
    const oculta = senha.type === 'password';
    senha.type = oculta ? 'text' : 'password';
    btnToggle.textContent = oculta ? 'Ocultar' : 'Mostrar';
    btnToggle.setAttribute('aria-label', oculta ? 'Ocultar senha' : 'Mostrar senha');
  });

  function atualizarEstado(mostrarErros = false) {
    const avaliacao = VeltriaUI.avaliarForcaSenha(senha.value);
    forcaWrap.dataset.nivel = String(avaliacao.pontos);
    forcaTexto.textContent = `Força: ${avaliacao.rotulo}`;

    itensRegras.forEach((item) => {
      const ok = avaliacao.resultados[item.dataset.regra];
      item.classList.toggle('is-ok', ok);
      item.querySelector('.rules__icon').textContent = ok ? '✓' : '×';
      item.querySelector('.rules__status').textContent = ok ? '(atendido)' : '(pendente)';
    });

    const nomeOk = nome.value.trim().length >= 2;
    const emailOk = emailValido(email.value);
    const confirmarOk = Boolean(confirmar.value) && confirmar.value === senha.value;

    if (mostrarErros || nome.dataset.tocado) {
      erroNome.textContent = nomeOk ? '' : 'Informe seu nome completo.';
      erroNome.hidden = nomeOk;
      nome.setAttribute('aria-invalid', String(!nomeOk));
    }

    if (mostrarErros || email.dataset.tocado) {
      erroEmail.textContent = emailOk ? '' : 'Informe um e-mail válido.';
      erroEmail.hidden = emailOk;
      email.setAttribute('aria-invalid', String(!emailOk));
    }

    if (mostrarErros || confirmar.dataset.tocado) {
      erroConfirmar.textContent = confirmarOk ? '' : 'As senhas precisam ser iguais.';
      erroConfirmar.hidden = confirmarOk;
      confirmar.setAttribute('aria-invalid', String(!confirmarOk));
    }

    const tudoValido = nomeOk && emailOk && avaliacao.valida && confirmarOk && termos.checked;
    btnEnviar.disabled = !tudoValido;
    return tudoValido;
  }

  [nome, email, senha, confirmar].forEach((campo) => {
    campo.addEventListener('blur', () => {
      campo.dataset.tocado = '1';
      atualizarEstado(false);
    });
    campo.addEventListener('input', () => atualizarEstado(false));
  });
  termos.addEventListener('change', () => atualizarEstado(false));

  form.addEventListener('submit', (evento) => {
    evento.preventDefault();
    if (!atualizarEstado(true)) return;
    OFH.salvarPerfil({ nome: nome.value.trim(), email: email.value.trim() });
    window.location.href = 'index.html?msg=conta-criada';
  });

  const modalTermos = document.getElementById('modal-termos');
  const btnAbrirTermos = document.getElementById('btn-abrir-termos');
  const btnFecharTermos = document.getElementById('termos-fechar');
  const btnFecharX = document.getElementById('termos-fechar-x');

  function fecharTermos() {
    modalTermos.classList.add('hidden');
    btnAbrirTermos.focus();
  }

  btnAbrirTermos.addEventListener('click', () => {
    modalTermos.classList.remove('hidden');
    btnFecharTermos.focus();
  });
  btnFecharTermos.addEventListener('click', fecharTermos);
  btnFecharX.addEventListener('click', fecharTermos);
  modalTermos.addEventListener('click', (e) => { if (e.target === modalTermos) fecharTermos(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalTermos.classList.contains('hidden')) fecharTermos();
  });

  atualizarEstado(false);
})();
