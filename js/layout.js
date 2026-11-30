(() => {
  const btnMenu = document.getElementById('btn-menu');
  const btnFecharMenu = document.getElementById('btn-fechar-menu');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('overlay');

  function abrirMenu() {
    if (!sidebar) return;
    sidebar.classList.add('is-open');
    if (overlay) overlay.hidden = false;
    if (btnMenu) {
      btnMenu.setAttribute('aria-expanded', 'true');
      btnMenu.setAttribute('aria-label', 'Fechar menu');
    }
  }

  function fecharMenu() {
    if (!sidebar) return;
    sidebar.classList.remove('is-open');
    if (overlay) overlay.hidden = true;
    if (btnMenu) {
      btnMenu.setAttribute('aria-expanded', 'false');
      btnMenu.setAttribute('aria-label', 'Abrir menu');
    }
  }

  if (btnMenu) {
    btnMenu.addEventListener('click', () => {
      sidebar.classList.contains('is-open') ? fecharMenu() : abrirMenu();
    });
  }
  if (btnFecharMenu) btnFecharMenu.addEventListener('click', fecharMenu);
  if (overlay) overlay.addEventListener('click', fecharMenu);

  const btnPerfil = document.getElementById('btn-perfil');
  const menuPerfil = document.getElementById('menu-perfil');

  function abrirPerfil() {
    if (!menuPerfil || !btnPerfil) return;
    menuPerfil.hidden = false;
    btnPerfil.setAttribute('aria-expanded', 'true');
  }

  function fecharPerfil() {
    if (!menuPerfil || !btnPerfil) return;
    menuPerfil.hidden = true;
    btnPerfil.setAttribute('aria-expanded', 'false');
  }

  if (btnPerfil && menuPerfil) {
    btnPerfil.addEventListener('click', (evento) => {
      evento.stopPropagation();
      menuPerfil.hidden ? abrirPerfil() : fecharPerfil();
    });

    document.addEventListener('click', (evento) => {
      if (!menuPerfil.hidden && !menuPerfil.contains(evento.target)) fecharPerfil();
    });
  }

  function sincronizarPerfilUI() {
    if (typeof OFH === 'undefined') return;
    const perfil = OFH.lerPerfil();
    const iniciais = OFH.iniciais(perfil.nome);
    document.querySelectorAll('.js-user-name').forEach((el) => { el.textContent = perfil.nome; });
    document.querySelectorAll('.js-user-email').forEach((el) => { el.textContent = perfil.email; });
    document.querySelectorAll('.js-user-avatar').forEach((el) => {
      if (perfil.avatar) {
        el.innerHTML = `<img src="${perfil.avatar}" alt="">`;
      } else {
        el.textContent = iniciais;
      }
    });
  }

  sincronizarPerfilUI();
  document.addEventListener('perfilmudou', sincronizarPerfilUI);

  const btnSair = document.getElementById('btn-sair');
  if (btnSair) {
    btnSair.addEventListener('click', () => {
      fecharPerfil();
      if (confirm('Deseja realmente sair da sua conta na Veltria?')) {
        window.location.href = 'index.html';
      }
    });
  }

  const btnCadastro = document.getElementById('btn-cadastro');
  if (btnCadastro) {
    btnCadastro.addEventListener('click', () => {
      fecharPerfil();
      window.location.href = 'configuracoes.html';
    });
  }

  document.addEventListener('keydown', (evento) => {
    if (evento.key !== 'Escape') return;
    if (menuPerfil && !menuPerfil.hidden) {
      fecharPerfil();
      if (btnPerfil) btnPerfil.focus();
    } else if (sidebar && sidebar.classList.contains('is-open')) {
      fecharMenu();
      if (btnMenu) btnMenu.focus();
    }
  });
})();
