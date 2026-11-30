const OFH = (() => {
  const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  const CHAVE_CONEXOES = 'ofh.conexoes';
  const CHAVE_CONSENT = 'veltria.consentimentos';
  const CHAVE_PERFIL = 'veltria.perfil';
  const CHAVE_PREFS = 'veltria.prefs';
  const CHAVE_METAS_VIS = 'veltria.metas.visual';
  const CHAVE_INST_EXTRAS = 'veltria.instituicoes.extras';

  const PADRAO_CONEXOES = { 'Nubank': true, 'Inter': true, 'Itaú': false };
  const PADRAO_CONSENT = {
    Nubank: {
      escopos: ['Dados cadastrais', 'Contas e saldos', 'Transações'],
      validade: '2027-09-30',
      autorizadoEm: '2026-09-30',
      expirado: false,
    },
    Inter: {
      escopos: ['Dados cadastrais', 'Investimentos'],
      validade: '2027-09-30',
      autorizadoEm: '2026-09-30',
      expirado: false,
    },
    'Itaú': {
      escopos: ['Cartões e faturas'],
      validade: '2026-08-15',
      autorizadoEm: '2025-08-15',
      expirado: true,
    },
  };
  const PADRAO_PERFIL = {
    nome: 'Ana Souza',
    email: 'ana@email.com',
    avatar: '',
  };
  const PADRAO_PREFS = {
    moeda: 'BRL',
    notifVencimento: true,
    notifConsentimento: true,
  };

  const moeda = (n) => {
    const numero = Math.abs(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    return `${n < 0 ? '−' : ''}R$ ${numero}`;
  };

  const normalizar = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

  const rotuloMes = (mes) => {
    const [ano, m] = mes.split('-');
    return `${MESES[Number(m) - 1]}/${ano}`;
  };

  const somarMeses = (mes, n) => {
    const [ano, m] = mes.split('-').map(Number);
    const i = ano * 12 + (m - 1) + n;
    return `${Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, '0')}`;
  };

  const lerJSON = (chave, padrao) => {
    try {
      const bruto = localStorage.getItem(chave);
      return bruto ? { ...padrao, ...JSON.parse(bruto) } : { ...padrao };
    } catch (e) {
      return { ...padrao };
    }
  };

  const salvarJSON = (chave, valor) => {
    try { localStorage.setItem(chave, JSON.stringify(valor)); } catch (e) {}
  };

  const lerConexoes = () => lerJSON(CHAVE_CONEXOES, PADRAO_CONEXOES);
  const conectada = (nome) => lerConexoes()[nome] === true;
  const definirConexao = (nome, valor) => {
    const atual = lerConexoes();
    atual[nome] = Boolean(valor);
    salvarJSON(CHAVE_CONEXOES, atual);
  };

  const lerConsentimentos = () => {
    const base = {};
    Object.keys(PADRAO_CONSENT).forEach((k) => { base[k] = { ...PADRAO_CONSENT[k] }; });
    try {
      const salvo = JSON.parse(localStorage.getItem(CHAVE_CONSENT) || '{}');
      Object.keys(salvo).forEach((k) => { base[k] = { ...(base[k] || {}), ...salvo[k] }; });
    } catch (e) {}
    return base;
  };

  const salvarConsentimento = (nome, dados) => {
    const todos = lerConsentimentos();
    todos[nome] = { ...(todos[nome] || {}), ...dados };
    salvarJSON(CHAVE_CONSENT, todos);
  };

  const lerInstituicoesExtras = () => {
    try {
      const lista = JSON.parse(localStorage.getItem(CHAVE_INST_EXTRAS) || '[]');
      return Array.isArray(lista) ? lista : [];
    } catch (e) {
      return [];
    }
  };

  const adicionarInstituicaoExtra = (inst) => {
    const atuais = lerInstituicoesExtras();
    if (!atuais.some((i) => i.id === inst.id)) {
      atuais.push(inst);
      salvarJSON(CHAVE_INST_EXTRAS, atuais);
    }
  };

  const lerPerfil = () => lerJSON(CHAVE_PERFIL, PADRAO_PERFIL);
  const salvarPerfil = (dados) => salvarJSON(CHAVE_PERFIL, { ...lerPerfil(), ...dados });

  const lerPreferencias = () => lerJSON(CHAVE_PREFS, PADRAO_PREFS);
  const salvarPreferencias = (dados) => salvarJSON(CHAVE_PREFS, { ...lerPreferencias(), ...dados });

  const lerMetasVisual = () => lerJSON(CHAVE_METAS_VIS, {});
  const salvarMetaVisual = (chave, dados) => {
    const todos = lerMetasVisual();
    todos[chave] = dados;
    salvarJSON(CHAVE_METAS_VIS, todos);
  };

  const iniciais = (nome) => {
    const partes = String(nome || '').trim().split(/\s+/).filter(Boolean);
    if (!partes.length) return 'VL';
    return (partes[0][0] + (partes.length > 1 ? partes[partes.length - 1][0] : '')).toUpperCase();
  };

  const cor = (nome) => getComputedStyle(document.documentElement).getPropertyValue(nome).trim();
  const cores = () => ({
    pri: cor('--cor-pri'),
    pri2: cor('--cor-pri2'),
    btn: cor('--cor-btn'),
    ok: cor('--cor-ok'),
    bad: cor('--cor-bad'),
    wn: cor('--cor-wn'),
    tx: cor('--cor-tx'),
    mu: cor('--cor-mu'),
    ln: cor('--cor-ln'),
    sf: cor('--cor-sf'),
    turq: cor('--cor-turquesa'),
    amber: cor('--cor-amarelo'),
  });

  return {
    MESES,
    moeda,
    normalizar,
    rotuloMes,
    somarMeses,
    conectada,
    definirConexao,
    lerConexoes,
    lerConsentimentos,
    salvarConsentimento,
    lerInstituicoesExtras,
    adicionarInstituicaoExtra,
    lerPerfil,
    salvarPerfil,
    lerPreferencias,
    salvarPreferencias,
    lerMetasVisual,
    salvarMetaVisual,
    iniciais,
    cores,
  };
})();
