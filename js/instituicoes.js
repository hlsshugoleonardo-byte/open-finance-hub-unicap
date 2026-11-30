(() => {
  const CATALOGO_NOVOS = [
    { id: 'Banco do Brasil', sigla: 'BB', slug: 'bb' },
    { id: 'Bradesco', sigla: 'Br', slug: 'br' },
    { id: 'Santander', sigla: 'Sa', slug: 'sa' },
    { id: 'Caixa', sigla: 'Cx', slug: 'cx' },
    { id: 'BTG Pactual', sigla: 'BT', slug: 'bt' },
    { id: 'C6 Bank', sigla: 'C6', slug: 'c6' },
  ];

  const lista = document.getElementById('lista-instituicoes');
  const aviso = document.getElementById('aviso-status');
  const cntConectadas = document.getElementById('cnt-conectadas');
  const cntDisponiveis = document.getElementById('cnt-disponiveis');
  const cntTotal = document.getElementById('cnt-total');

  function atualizarContadores() {
    const cards = [...document.querySelectorAll('.conn')];
    const conectadas = cards.filter((c) => OFH.conectada(c.dataset.nome)).length;
    cntConectadas.textContent = String(conectadas);
    cntDisponiveis.textContent = String(cards.length - conectadas);
    cntTotal.textContent = String(cards.length);
  }

  function criarCardExtra(inst) {
    if (document.querySelector(`.conn[data-nome="${inst.id}"]`)) return;
    const li = document.createElement('li');
    li.innerHTML = `
      <article class="conn conn--on" data-nome="${inst.id}" data-tipo="${inst.desc}">
        <div class="conn__left">
          <span class="inst-logo inst-logo--lg inst-logo--${inst.slug}" aria-hidden="true">${inst.sigla}</span>
          <div class="conn__info">
            <div class="conn__title-row">
              <h2 class="conn__name"></h2>
              <span class="badge badge--on">Conectada</span>
            </div>
            <span class="selo-compartilhado">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z"/></svg>
              <span class="conn__desc">Compartilhamento autorizado</span>
            </span>
            <p class="conn__meta"></p>
          </div>
        </div>
        <div class="conn__actions">
          <button type="button" class="conn__btn conn__btn--outline">Revogar acesso</button>
        </div>
      </article>
    `;
    li.querySelector('.conn__name').textContent = inst.id;
    li.querySelector('.conn__meta').textContent = inst.desc;
    lista.appendChild(li);
    atualizarCard(li.querySelector('.conn'), OFH.conectada(inst.id), false);
  }

  function atualizarCard(card, conectado, anunciar = true) {
    const nome = card.dataset.nome;
    const consent = OFH.lerConsentimentos()[nome] || {};
    const expirado = !conectado && Boolean(consent.expirado);

    const badge = card.querySelector('.badge');
    const selo = card.querySelector('.selo-compartilhado');
    const desc = card.querySelector('.conn__desc');
    const botao = card.querySelector('.conn__btn');

    card.classList.toggle('conn--on', conectado);
    card.classList.toggle('conn--off', !conectado);

    badge.classList.remove('badge--on', 'badge--off', 'badge--warn');
    if (conectado) {
      badge.classList.add('badge--on');
      badge.textContent = 'Conectada';
    } else if (expirado) {
      badge.classList.add('badge--warn');
      badge.textContent = 'Consentimento expirado';
    } else {
      badge.classList.add('badge--off');
      badge.textContent = 'Desconectada';
    }

    selo.classList.toggle('selo-compartilhado--off', !conectado);
    desc.textContent = conectado
      ? 'Compartilhamento autorizado'
      : expirado ? 'Permissão expirada · renove para sincronizar' : 'Sem compartilhamento';

    botao.classList.toggle('conn__btn--outline', conectado);
    botao.classList.toggle('conn__btn--solid', !conectado);
    botao.textContent = conectado ? 'Revogar acesso' : (expirado ? 'Renovar permissão' : 'Conectar');
    botao.setAttribute('aria-label', `${botao.textContent} ${nome}`);

    if (anunciar) {
      OFH.definirConexao(nome, conectado);
      aviso.textContent = conectado
        ? `${nome} conectada. Compartilhamento autorizado.`
        : `Acesso de ${nome} revogado. Sem compartilhamento.`;
    }
    atualizarContadores();
  }

  function prenderFoco(modalEl, evento) {
    if (evento.key !== 'Tab') return;
    const focaveis = [...modalEl.querySelectorAll('button, a[href], input, select, [tabindex]:not([tabindex="-1"])')]
      .filter((el) => !el.disabled && el.offsetParent !== null);
    if (!focaveis.length) return;
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  const modalRevogar = document.getElementById('modal-revogar');
  const modalTitulo = document.getElementById('modal-titulo');
  const btnVoltar = document.getElementById('modal-voltar');
  const btnConfirmar = document.getElementById('modal-confirmar');
  const btnRevogarX = document.getElementById('modal-revogar-x');

  let cardAlvo = null;
  let botaoOrigem = null;

  function abrirModalRevogar(card, botao) {
    cardAlvo = card;
    botaoOrigem = botao;
    modalTitulo.textContent = `Revogar acesso ao ${card.dataset.nome}?`;
    modalRevogar.classList.remove('hidden');
    btnVoltar.focus();
  }

  function fecharModalRevogar() {
    modalRevogar.classList.add('hidden');
    if (botaoOrigem) botaoOrigem.focus();
    cardAlvo = null;
    botaoOrigem = null;
  }

  btnVoltar.addEventListener('click', fecharModalRevogar);
  btnRevogarX.addEventListener('click', fecharModalRevogar);
  modalRevogar.addEventListener('click', (e) => { if (e.target === modalRevogar) fecharModalRevogar(); });

  btnConfirmar.addEventListener('click', () => {
    const card = cardAlvo;
    const nome = card.dataset.nome;
    OFH.salvarConsentimento(nome, { expirado: false });
    fecharModalRevogar();
    atualizarCard(card, false, true);
    VeltriaUI.toast(`Acesso de ${nome} revogado.`, 'aviso');
  });

  const modalConectar = document.getElementById('modal-conectar');
  const conectarNome = document.getElementById('modal-conectar-instituicao');
  const conectarTipo = document.getElementById('modal-conectar-tipo');
  const avisoExpirado = document.getElementById('aviso-expirado');
  const btnConectarVoltar = document.getElementById('modal-conectar-voltar');
  const btnConectarX = document.getElementById('modal-conectar-x');
  const btnConectarOk = document.getElementById('modal-conectar-confirmar');

  let cardConectar = null;
  let botaoConectar = null;

  function abrirModalConectar(card, botao) {
    cardConectar = card;
    botaoConectar = botao;
    const nome = card.dataset.nome;
    const consent = OFH.lerConsentimentos()[nome] || {};
    conectarNome.textContent = nome;
    conectarTipo.textContent = card.dataset.tipo || 'Conta conectada';
    avisoExpirado.hidden = !consent.expirado;
    modalConectar.classList.remove('hidden');
    btnConectarOk.focus();
  }

  function fecharModalConectar() {
    modalConectar.classList.add('hidden');
    if (botaoConectar) botaoConectar.focus();
    cardConectar = null;
    botaoConectar = null;
  }

  btnConectarVoltar.addEventListener('click', fecharModalConectar);
  btnConectarX.addEventListener('click', fecharModalConectar);
  modalConectar.addEventListener('click', (e) => { if (e.target === modalConectar) fecharModalConectar(); });

  btnConectarOk.addEventListener('click', () => {
    const card = cardConectar;
    const nome = card.dataset.nome;
    const hoje = new Date();
    const validade = new Date(hoje.getFullYear() + 1, hoje.getMonth(), hoje.getDate());
    OFH.salvarConsentimento(nome, {
      autorizadoEm: hoje.toISOString().slice(0, 10),
      validade: validade.toISOString().slice(0, 10),
      expirado: false,
    });
    fecharModalConectar();
    atualizarCard(card, true, true);
    VeltriaUI.toast(`${nome} reconectada com sucesso.`, 'ok');
  });

  const modalNova = document.getElementById('modal-nova-conta');
  const btnNovaConta = document.getElementById('btn-nova-conta');
  const novaTitulo = document.getElementById('nova-conta-titulo');
  const novaRotulo = document.getElementById('nova-etapa-rotulo');
  const novaDots = [...document.querySelectorAll('#nova-stepper .stepper__dot')];
  const novaListaBancos = document.getElementById('nova-lista-bancos');
  const novaTipoSelect = document.getElementById('nova-tipo-conta');
  const novaPassos = {
    1: document.getElementById('nova-passo-1'),
    2: document.getElementById('nova-passo-2'),
    3: document.getElementById('nova-passo-3'),
    4: document.getElementById('nova-passo-4'),
    5: document.getElementById('nova-passo-5'),
    6: document.getElementById('nova-passo-6'),
    erro: document.getElementById('nova-passo-erro'),
  };

  let bancoSelecionado = null;
  let escoposNovos = [];

  function irParaPassoNovo(passo) {
    Object.entries(novaPassos).forEach(([k, el]) => { el.hidden = k !== String(passo); });
    const num = typeof passo === 'number' ? passo : 4;
    const titulos = {
      1: 'Vincular nova conta bancária',
      2: 'Dados, finalidade e prazo',
      3: 'Escolha o que autorizar',
      4: 'Redirecionamento seguro',
      5: 'Confirmação na instituição',
      6: 'Conta vinculada',
      erro: 'Erro de conexão',
    };
    novaTitulo.textContent = titulos[passo] || 'Vincular nova conta bancária';
    novaRotulo.textContent = passo === 'erro' ? 'Falha temporária' : `Etapa ${num} de 6`;
    novaDots.forEach((d, idx) => {
      d.classList.toggle('is-done', idx < num - 1);
      d.classList.toggle('is-current', idx === num - 1);
    });
  }

  function renderOpcoesBancos() {
    const existentes = new Set([...document.querySelectorAll('.conn')].map((c) => c.dataset.nome));
    const disponiveis = CATALOGO_NOVOS.filter((b) => !existentes.has(b.id));
    bancoSelecionado = null;

    if (!disponiveis.length) {
      novaListaBancos.innerHTML = '<p class="modal__text" style="grid-column: 1 / -1;">Todas as instituições disponíveis já estão vinculadas.</p>';
      document.getElementById('nova-p1-avancar').disabled = true;
      return;
    }

    document.getElementById('nova-p1-avancar').disabled = false;
    novaListaBancos.replaceChildren(...disponiveis.map((b) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'banco-opcao';
      btn.dataset.id = b.id;
      btn.innerHTML = `<span class="inst-logo inst-logo--${b.slug}" aria-hidden="true">${b.sigla}</span><span class="banco-opcao__nome">${b.id}</span>`;
      btn.addEventListener('click', () => {
        bancoSelecionado = b;
        novaListaBancos.querySelectorAll('.banco-opcao').forEach((x) => x.classList.toggle('is-selected', x === btn));
        document.getElementById('nova-p1-erro').hidden = true;
      });
      return btn;
    }));
  }

  function abrirModalNova() {
    renderOpcoesBancos();
    document.getElementById('nova-p1-erro').hidden = true;
    document.getElementById('nova-aviso-negado').hidden = true;
    document.getElementById('nova-p3-erro').hidden = true;
    document.querySelectorAll('#nova-escopo-lista input[type="checkbox"]').forEach((c) => { c.checked = true; });
    irParaPassoNovo(1);
    modalNova.classList.remove('hidden');
    const primeiro = novaListaBancos.querySelector('button') || document.getElementById('nova-cancelar');
    primeiro.focus();
  }

  function fecharModalNova() {
    modalNova.classList.add('hidden');
    btnNovaConta.focus();
  }

  btnNovaConta.addEventListener('click', abrirModalNova);
  document.getElementById('nova-cancelar').addEventListener('click', fecharModalNova);
  document.getElementById('nova-conta-x').addEventListener('click', fecharModalNova);
  modalNova.addEventListener('click', (e) => { if (e.target === modalNova) fecharModalNova(); });

  document.getElementById('nova-p1-avancar').addEventListener('click', () => {
    if (!bancoSelecionado) {
      document.getElementById('nova-p1-erro').hidden = false;
      return;
    }
    document.getElementById('nova-p2-inst').textContent = bancoSelecionado.id;
    document.getElementById('nova-p4-inst').textContent = bancoSelecionado.id;
    document.getElementById('nova-p5-inst').textContent = bancoSelecionado.id;
    document.getElementById('nova-p5-tipo').textContent = novaTipoSelect.value;
    document.getElementById('nova-p6-inst').textContent = bancoSelecionado.id;
    irParaPassoNovo(2);
  });

  document.getElementById('nova-p2-voltar').addEventListener('click', () => irParaPassoNovo(1));
  document.getElementById('nova-p2-avancar').addEventListener('click', () => {
    document.getElementById('nova-aviso-negado').hidden = true;
    irParaPassoNovo(3);
  });

  document.getElementById('nova-p3-negar').addEventListener('click', () => {
    document.getElementById('nova-aviso-negado').hidden = false;
    irParaPassoNovo(2);
  });

  document.getElementById('nova-p3-avancar').addEventListener('click', () => {
    escoposNovos = [...document.querySelectorAll('#nova-escopo-lista input:checked')].map((i) => i.value);
    if (!escoposNovos.length) {
      document.getElementById('nova-p3-erro').hidden = false;
      return;
    }
    document.getElementById('nova-p3-erro').hidden = true;
    document.getElementById('nova-p5-escopos').textContent = escoposNovos.join(', ');
    irParaPassoNovo(4);
  });

  document.getElementById('nova-p4-erro').addEventListener('click', () => irParaPassoNovo('erro'));
  document.getElementById('nova-p4-avancar').addEventListener('click', () => irParaPassoNovo(5));
  document.getElementById('nova-perro-cancelar').addEventListener('click', fecharModalNova);
  document.getElementById('nova-perro-tentar').addEventListener('click', () => irParaPassoNovo(4));

  document.getElementById('nova-p5-negar').addEventListener('click', () => {
    document.getElementById('nova-aviso-negado').hidden = false;
    irParaPassoNovo(2);
  });

  document.getElementById('nova-confirmar').addEventListener('click', () => {
    if (!bancoSelecionado) return;
    const hoje = new Date();
    const validade = new Date(hoje.getFullYear() + 1, hoje.getMonth(), hoje.getDate());
    const novaInst = {
      id: bancoSelecionado.id,
      sigla: bancoSelecionado.sigla,
      slug: bancoSelecionado.slug,
      desc: novaTipoSelect.value,
    };

    OFH.adicionarInstituicaoExtra(novaInst);
    OFH.definirConexao(novaInst.id, true);
    OFH.salvarConsentimento(novaInst.id, {
      escopos: escoposNovos.length ? escoposNovos : ['Dados cadastrais', 'Contas e saldos'],
      autorizadoEm: hoje.toISOString().slice(0, 10),
      validade: validade.toISOString().slice(0, 10),
      expirado: false,
    });

    criarCardExtra(novaInst);
    atualizarContadores();
    document.getElementById('nova-p6-validade').textContent = validade.toLocaleDateString('pt-BR');
    irParaPassoNovo(6);
    VeltriaUI.toast(`${novaInst.id} vinculada com sucesso.`, 'ok');
  });

  document.getElementById('nova-concluir').addEventListener('click', fecharModalNova);

  lista.addEventListener('click', (evento) => {
    const botao = evento.target.closest('.conn__btn');
    if (!botao) return;
    const card = botao.closest('.conn');
    if (card.classList.contains('conn--on')) {
      abrirModalRevogar(card, botao);
    } else {
      abrirModalConectar(card, botao);
    }
  });

  document.addEventListener('keydown', (evento) => {
    if (!modalRevogar.classList.contains('hidden')) {
      if (evento.key === 'Escape') fecharModalRevogar();
      prenderFoco(modalRevogar, evento);
    } else if (!modalConectar.classList.contains('hidden')) {
      if (evento.key === 'Escape') fecharModalConectar();
      prenderFoco(modalConectar, evento);
    } else if (!modalNova.classList.contains('hidden')) {
      if (evento.key === 'Escape') fecharModalNova();
      prenderFoco(modalNova, evento);
    }
  });

  OFH.lerInstituicoesExtras().forEach(criarCardExtra);
  document.querySelectorAll('.conn').forEach((card) => {
    atualizarCard(card, OFH.conectada(card.dataset.nome), false);
  });
})();
