(() => {
  const etapas = {
    email: document.getElementById('etapa-email'),
    confirmacao: document.getElementById('etapa-confirmacao'),
    expirado: document.getElementById('etapa-expirado'),
    novaSenha: document.getElementById('etapa-nova-senha'),
  };

  function mostrarEtapa(chave) {
    Object.entries(etapas).forEach(([k, el]) => { el.hidden = k !== chave; });
  }

  const formEmail = document.getElementById('form-email');
  const inputEmail = document.getElementById('rec-email');
  const erroEmail = document.getElementById('erro-rec-email');

  formEmail.addEventListener('submit', (e) => {
    e.preventDefault();
    const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inputEmail.value.trim());
    erroEmail.textContent = ok ? '' : 'Informe um endereço de e-mail válido.';
    erroEmail.hidden = ok;
    inputEmail.setAttribute('aria-invalid', String(!ok));
    if (!ok) {
      inputEmail.focus();
      return;
    }
    mostrarEtapa('confirmacao');
  });

  document.getElementById('btn-simular-link').addEventListener('click', () => mostrarEtapa('novaSenha'));
  document.getElementById('btn-simular-expirado').addEventListener('click', () => mostrarEtapa('expirado'));
  document.getElementById('btn-solicitar-novo').addEventListener('click', () => {
    mostrarEtapa('email');
    inputEmail.focus();
  });

  const formNova = document.getElementById('form-nova-senha');
  const novaSenha = document.getElementById('nova-senha');
  const confirma = document.getElementById('confirma-nova-senha');
  const erroConfirma = document.getElementById('erro-confirma-nova');
  const btnSalvar = document.getElementById('btn-salvar-nova');
  const btnToggle = document.getElementById('toggle-nova-senha');
  const forcaWrap = document.getElementById('rec-forca');
  const forcaTexto = document.getElementById('rec-forca-texto');
  const regrasEls = etapas.novaSenha.querySelectorAll('.rules__item');

  btnToggle.addEventListener('click', () => {
    const oculta = novaSenha.type === 'password';
    novaSenha.type = oculta ? 'text' : 'password';
    btnToggle.textContent = oculta ? 'Ocultar' : 'Mostrar';
    btnToggle.setAttribute('aria-label', oculta ? 'Ocultar senha' : 'Mostrar senha');
  });

  function validarNova() {
    const avaliacao = VeltriaUI.avaliarForcaSenha(novaSenha.value);
    forcaWrap.dataset.nivel = String(avaliacao.pontos);
    forcaTexto.textContent = `Força: ${avaliacao.rotulo}`;

    regrasEls.forEach((item) => {
      const ok = avaliacao.resultados[item.dataset.regra];
      item.classList.toggle('is-ok', ok);
      item.querySelector('.rules__icon').textContent = ok ? '✓' : '×';
    });

    const iguais = Boolean(confirma.value) && confirma.value === novaSenha.value;
    if (confirma.value) {
      erroConfirma.textContent = iguais ? '' : 'As senhas precisam ser iguais.';
      erroConfirma.hidden = iguais;
      confirma.setAttribute('aria-invalid', String(!iguais));
    } else {
      erroConfirma.hidden = true;
    }

    btnSalvar.disabled = !(avaliacao.valida && iguais);
    return avaliacao.valida && iguais;
  }

  novaSenha.addEventListener('input', validarNova);
  confirma.addEventListener('input', validarNova);

  formNova.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validarNova()) return;
    window.location.href = 'index.html?msg=senha-redefinida';
  });
})();
