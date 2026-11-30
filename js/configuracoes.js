(() => {
  const perfil = OFH.lerPerfil();
  const prefs = OFH.lerPreferencias();

  const inputNome = document.getElementById('perfil-nome');
  const inputEmail = document.getElementById('perfil-email');
  const inputAvatar = document.getElementById('input-avatar');
  const selectTema = document.getElementById('pref-tema');
  const selectMoeda = document.getElementById('pref-moeda');
  const checkNotifConsent = document.getElementById('pref-notif-consent');
  const checkNotifVenc = document.getElementById('pref-notif-venc');

  inputNome.value = perfil.nome;
  inputEmail.value = perfil.email;
  selectTema.value = window.VeltriaTema ? window.VeltriaTema.atual() : 'light';
  selectMoeda.value = prefs.moeda || 'BRL';
  checkNotifConsent.checked = Boolean(prefs.notifConsentimento);
  checkNotifVenc.checked = Boolean(prefs.notifVencimento);

  document.getElementById('form-perfil').addEventListener('submit', (e) => {
    e.preventDefault();
    const nome = inputNome.value.trim();
    const email = inputEmail.value.trim();
    if (nome.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      VeltriaUI.toast('Informe um nome e e-mail válidos.', 'erro');
      return;
    }
    OFH.salvarPerfil({ nome, email });
    document.dispatchEvent(new CustomEvent('perfilmudou'));
    VeltriaUI.toast('Dados pessoais atualizados.', 'ok');
  });

  inputAvatar.addEventListener('change', () => {
    const arquivo = inputAvatar.files && inputAvatar.files[0];
    if (!arquivo) return;
    if (arquivo.size > 1500000) {
      VeltriaUI.toast('Escolha uma imagem menor que 1,5 MB.', 'erro');
      return;
    }
    const leitor = new FileReader();
    leitor.onload = () => {
      OFH.salvarPerfil({ avatar: String(leitor.result) });
      document.dispatchEvent(new CustomEvent('perfilmudou'));
      VeltriaUI.toast('Foto de perfil atualizada.', 'ok');
    };
    leitor.readAsDataURL(arquivo);
  });

  document.getElementById('btn-remover-avatar').addEventListener('click', () => {
    OFH.salvarPerfil({ avatar: '' });
    document.dispatchEvent(new CustomEvent('perfilmudou'));
    VeltriaUI.toast('Avatar restaurado para iniciais.', 'info');
  });

  selectTema.addEventListener('change', () => {
    if (window.VeltriaTema) window.VeltriaTema.definir(selectTema.value);
  });

  document.getElementById('btn-salvar-prefs').addEventListener('click', () => {
    OFH.salvarPreferencias({
      moeda: selectMoeda.value,
      notifConsentimento: checkNotifConsent.checked,
      notifVencimento: checkNotifVenc.checked,
    });
    VeltriaUI.toast('Preferências salvas.', 'ok');
  });

  const slugMap = { Nubank: 'nu', Inter: 'in', 'Itaú': 'it' };
  const listaConsent = document.getElementById('lista-consentimentos');

  function formatarDataISO(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}$/.test(iso)) return '—';
    const [a, m, d] = iso.split('-');
    return `${d}/${m}/${a}`;
  }

  function renderConsentimentos() {
    const consentimentos = OFH.lerConsentimentos();
    const todasInsts = [
      ...window.DADOS.instituicoes.map((i) => ({ ...i, slug: slugMap[i.id] || 'it' })),
      ...OFH.lerInstituicoesExtras(),
    ];

    listaConsent.replaceChildren(...todasInsts.map((inst) => {
      const on = OFH.conectada(inst.id);
      const info = consentimentos[inst.id] || {};
      const expirado = !on && Boolean(info.expirado);
      const li = document.createElement('li');
      li.className = 'consent-item';

      const badgeClasse = on ? 'badge--on' : (expirado ? 'badge--warn' : 'badge--off');
      const badgeTexto = on ? 'Conectada' : (expirado ? 'Expirado' : 'Desconectada');
      const escoposTexto = (info.escopos || []).join(', ') || 'Sem dados ativos';
      const validadeTexto = on ? `Válido até ${formatarDataISO(info.validade)}` : (expirado ? `Expirou em ${formatarDataISO(info.validade)}` : 'Compartilhamento encerrado');

      li.innerHTML = `
        <div class="consent-item__left">
          <span class="inst-logo inst-logo--${inst.slug}" aria-hidden="true">${inst.sigla}</span>
          <div class="consent-item__info">
            <div class="consent-item__top">
              <strong class="consent-item__name">${inst.id}</strong>
              <span class="badge ${badgeClasse}">${badgeTexto}</span>
            </div>
            <p class="consent-item__meta">${escoposTexto}</p>
            <p class="consent-item__meta">${validadeTexto}</p>
          </div>
        </div>
        <div>
          ${on
            ? `<button type="button" class="btn-danger js-revogar" data-inst="${inst.id}">Revogar</button>`
            : `<a href="instituicoes.html" class="btn-secondary">${expirado ? 'Renovar permissão' : 'Conectar'}</a>`}
        </div>
      `;
      return li;
    }));
  }

  listaConsent.addEventListener('click', (e) => {
    const btn = e.target.closest('.js-revogar');
    if (!btn) return;
    const nome = btn.dataset.inst;
    if (!confirm(`Revogar compartilhamento de dados do ${nome}?`)) return;
    OFH.definirConexao(nome, false);
    OFH.salvarConsentimento(nome, { expirado: false });
    renderConsentimentos();
    VeltriaUI.toast(`Consentimento do ${nome} revogado.`, 'aviso');
  });

  renderConsentimentos();

  const segNova = document.getElementById('seg-nova');
  const segAtual = document.getElementById('seg-atual');
  const segForca = document.getElementById('seg-forca');
  const segForcaTexto = document.getElementById('seg-forca-texto');
  const segErro = document.getElementById('seg-erro');

  segNova.addEventListener('input', () => {
    const av = VeltriaUI.avaliarForcaSenha(segNova.value);
    segForca.dataset.nivel = String(av.pontos);
    segForcaTexto.textContent = `Força: ${av.rotulo}`;
  });

  document.getElementById('form-senha').addEventListener('submit', (e) => {
    e.preventDefault();
    const av = VeltriaUI.avaliarForcaSenha(segNova.value);
    if (!segAtual.value) {
      segErro.textContent = 'Informe sua senha atual.';
      segErro.hidden = false;
      return;
    }
    if (!av.valida) {
      segErro.textContent = 'A nova senha precisa ter 8+ caracteres, maiúscula, número e símbolo.';
      segErro.hidden = false;
      return;
    }
    segErro.hidden = true;
    segAtual.value = '';
    segNova.value = '';
    segForca.dataset.nivel = '0';
    segForcaTexto.textContent = 'Força: Digite uma senha';
    VeltriaUI.toast('Senha alterada com sucesso.', 'ok');
  });

  document.getElementById('cfg-sair').addEventListener('click', () => {
    if (confirm('Deseja sair da sua conta na Veltria?')) {
      window.location.href = 'index.html';
    }
  });

  const modalExcluir = document.getElementById('modal-excluir-conta');
  const btnAbrirExc = document.getElementById('cfg-excluir');
  const fecharExc = () => {
    modalExcluir.classList.add('hidden');
    btnAbrirExc.focus();
  };

  btnAbrirExc.addEventListener('click', () => {
    modalExcluir.classList.remove('hidden');
    document.getElementById('exc-cancelar').focus();
  });
  document.getElementById('exc-cancelar').addEventListener('click', fecharExc);
  document.getElementById('exc-x').addEventListener('click', fecharExc);
  modalExcluir.addEventListener('click', (e) => { if (e.target === modalExcluir) fecharExc(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !modalExcluir.classList.contains('hidden')) fecharExc();
  });

  document.getElementById('exc-confirmar').addEventListener('click', () => {
    try { localStorage.clear(); } catch (e) {}
    window.location.href = 'index.html';
  });
})();
