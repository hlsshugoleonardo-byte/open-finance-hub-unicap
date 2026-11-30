const VeltriaUI = (() => {
  function obterContainer() {
    let el = document.getElementById('toast-container');
    if (!el) {
      el = document.createElement('div');
      el.id = 'toast-container';
      el.className = 'toast-container';
      el.setAttribute('aria-live', 'polite');
      el.setAttribute('aria-atomic', 'false');
      document.body.appendChild(el);
    }
    return el;
  }

  function toast(mensagem, tipo = 'info', duracao = 4200) {
    const container = obterContainer();
    const item = document.createElement('div');
    item.className = `toast toast--${tipo}`;
    item.setAttribute('role', tipo === 'erro' ? 'alert' : 'status');

    const texto = document.createElement('span');
    texto.textContent = mensagem;

    const fechar = document.createElement('button');
    fechar.type = 'button';
    fechar.className = 'toast__fechar';
    fechar.setAttribute('aria-label', 'Fechar notificação');
    fechar.textContent = '×';
    fechar.addEventListener('click', () => item.remove());

    item.append(texto, fechar);
    container.appendChild(item);

    if (duracao > 0) {
      setTimeout(() => {
        if (item.parentNode) item.remove();
      }, duracao);
    }
  }

  const regrasSenha = {
    tamanho: (v) => v.length >= 8,
    maiuscula: (v) => /[A-ZÀ-Ý]/.test(v),
    numero: (v) => /\d/.test(v),
    simbolo: (v) => /[^A-Za-z0-9\s]/.test(v),
  };

  function avaliarForcaSenha(valor) {
    const resultados = {
      tamanho: regrasSenha.tamanho(valor),
      maiuscula: regrasSenha.maiuscula(valor),
      numero: regrasSenha.numero(valor),
      simbolo: regrasSenha.simbolo(valor),
    };
    const pontos = Object.values(resultados).filter(Boolean).length;
    const rotulos = ['Digite uma senha', 'Fraca', 'Razoável', 'Boa', 'Forte'];
    return {
      resultados,
      pontos,
      valida: pontos === 4,
      rotulo: valor ? rotulos[pontos] : rotulos[0],
    };
  }

  return { toast, avaliarForcaSenha, regrasSenha };
})();
