(function () {
  var CHAVE = 'ofh.tema';

  function lerSalvo() {
    try { return localStorage.getItem(CHAVE); } catch (e) { return null; }
  }

  function salvar(tema) {
    try { localStorage.setItem(CHAVE, tema); } catch (e) {}
  }

  function aplicarTema(tema, disparar) {
    var normalizado = tema === 'dark' ? 'dark' : 'light';
    document.documentElement.dataset.tema = normalizado;
    document.documentElement.dataset.theme = normalizado;
    salvar(normalizado);
    atualizarBotoes();
    if (disparar) {
      document.dispatchEvent(new CustomEvent('temamudou', { detail: normalizado }));
    }
  }

  var iconeLua = '<svg class="tema-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/></svg>';
  var iconeSol = '<svg class="tema-btn__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>';

  function atualizarBotoes() {
    var escuro = document.documentElement.dataset.tema === 'dark';
    document.querySelectorAll('.js-tema').forEach(function (b) {
      b.innerHTML = (escuro ? iconeSol : iconeLua) + '<span class="tema-btn__label">' + (escuro ? 'Modo claro' : 'Modo escuro') + '</span>';
      b.setAttribute('aria-pressed', String(escuro));
      b.setAttribute('aria-label', escuro ? 'Ativar modo claro' : 'Ativar modo escuro');
    });
    var seletor = document.getElementById('pref-tema');
    if (seletor && seletor.value !== (escuro ? 'dark' : 'light')) {
      seletor.value = escuro ? 'dark' : 'light';
    }
  }

  window.VeltriaTema = {
    definir: function (tema) { aplicarTema(tema, true); },
    atual: function () { return document.documentElement.dataset.tema === 'dark' ? 'dark' : 'light'; },
  };

  var inicial = lerSalvo() === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.tema = inicial;
  document.documentElement.dataset.theme = inicial;

  document.addEventListener('DOMContentLoaded', function () {
    atualizarBotoes();
    document.querySelectorAll('.js-tema').forEach(function (b) {
      b.addEventListener('click', function () {
        var novo = document.documentElement.dataset.tema === 'dark' ? 'light' : 'dark';
        aplicarTema(novo, true);
      });
    });
  });
})();
