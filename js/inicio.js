const DETALHES = [
  { rotulo: 'Investimentos', inst: 'Inter', cor: 'pri', sub: 'Aplicações e poupança' },
  { rotulo: 'Contas', inst: 'Nubank', cor: 'ok', sub: 'Saldo disponível em conta' },
  { rotulo: 'Crédito (fatura)', inst: 'Itaú', cor: 'bad', sub: 'Fatura aberta no mês' },
];

let rosca = null;

function renderizar() {
  const { instituicoes, saldos, meta } = window.DADOS;
  const cores = OFH.cores();
  const ativas = instituicoes.filter((i) => OFH.conectada(i.id));
  const inativas = instituicoes.filter((i) => !OFH.conectada(i.id));

  const vazioEl = document.getElementById('inicio-vazio');
  const conteudoEl = document.getElementById('inicio-conteudo');
  vazioEl.hidden = ativas.length > 0;
  conteudoEl.hidden = ativas.length === 0;

  const total = ativas.reduce((soma, i) => soma + saldos[i.id], 0);
  document.getElementById('total').textContent = OFH.moeda(total);
  document.getElementById('total-referencia').textContent = `Referência: ${OFH.rotuloMes(meta.mesRef)} · ${ativas.length} de ${instituicoes.length} conectadas`;

  const nomeNota = (i) => (i.id === 'Itaú' ? 'a fatura do Itaú' : `os dados do ${i.id}`);
  document.getElementById('total-nota').textContent = ativas.length === 0
    ? 'Nenhuma instituição conectada'
    : inativas.length ? `Sem ${inativas.map(nomeNota).join(' e ')} (desconectado)` : 'Todas as instituições conectadas e consolidadas';

  const kpiRow = document.getElementById('kpi-row');
  kpiRow.replaceChildren(...DETALHES.map((d) => {
    const on = OFH.conectada(d.inst);
    const art = document.createElement('article');
    art.className = 'kpi-card' + (on ? '' : ' kpi-card--off');
    art.innerHTML = `
      <div class="kpi-card__top">
        <span class="kpi-card__label"></span>
        <span class="badge ${on ? 'badge--on' : 'badge--off'}">${on ? 'Conectada' : 'Desconectada'}</span>
      </div>
      <p class="kpi-card__valor"></p>
      <p class="kpi-card__sub"></p>
    `;
    art.querySelector('.kpi-card__label').textContent = d.rotulo;
    art.querySelector('.kpi-card__valor').textContent = on ? OFH.moeda(saldos[d.inst]) : '—';
    art.querySelector('.kpi-card__sub').textContent = on ? `${d.inst} · ${d.sub}` : `${d.inst} sem compartilhamento`;
    return art;
  }));

  const legenda = document.getElementById('legenda');
  legenda.replaceChildren(...DETALHES.map((d) => {
    const on = OFH.conectada(d.inst);
    const li = document.createElement('li');
    li.className = 'legend__item' + (on ? '' : ' is-off');
    li.innerHTML =
      `<span class="legend__left"><span class="legend__dot legend__dot--${d.cor}" aria-hidden="true"></span><span class="legend__name"></span></span>` +
      `<span class="legend__value"></span>`;
    li.querySelector('.legend__name').textContent = d.rotulo;
    li.querySelector('.legend__value').textContent = on ? OFH.moeda(saldos[d.inst]) : `${d.inst} desconectado`;
    return li;
  }));

  const fatias = DETALHES.filter((d) => OFH.conectada(d.inst));
  document.getElementById('donut-wrap').hidden = fatias.length === 0;
  document.getElementById('donut-vazio').hidden = fatias.length > 0;
  if (rosca) { rosca.destroy(); rosca = null; }
  if (fatias.length) {
    const corFatia = (c) => (c === 'ok' ? cores.turq : cores[c]);
    const soma = fatias.reduce((s, d) => s + Math.abs(saldos[d.inst]), 0);
    rosca = new Chart(document.getElementById('grafico-rosca'), {
      type: 'doughnut',
      data: {
        labels: fatias.map((d) => d.rotulo),
        datasets: [{
          data: fatias.map((d) => Math.abs(saldos[d.inst])),
          backgroundColor: fatias.map((d) => corFatia(d.cor)),
          borderColor: cores.sf,
          borderWidth: 3,
        }],
      },
      options: {
        cutout: '66%',
        maintainAspectRatio: false,
        animation: { duration: 280 },
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (c) => {
                const d = fatias[c.dataIndex];
                const pct = (Math.abs(saldos[d.inst]) / soma * 100).toFixed(1).replace('.', ',');
                return `${d.rotulo}: ${OFH.moeda(saldos[d.inst])} (${pct}% da composição)`;
              },
            },
          },
        },
      },
    });
    document.getElementById('grafico-rosca').setAttribute(
      'aria-label',
      'Gráfico de rosca: ' + fatias.map((d) =>
        `${d.rotulo.toLowerCase()} ${(Math.abs(saldos[d.inst]) / soma * 100).toFixed(0)}%`).join(', ')
    );
  }

  const slugMap = { Nubank: 'nu', Inter: 'in', 'Itaú': 'it' };
  document.getElementById('inst-lista').replaceChildren(...instituicoes.map((i) => {
    const on = OFH.conectada(i.id);
    const li = document.createElement('li');
    li.innerHTML = `
      <a href="configuracoes.html#consentimentos" class="inst-card${on ? '' : ' inst-card--off'}" aria-label="Gerenciar consentimento de ${i.id}">
        <span class="inst-logo inst-logo--${slugMap[i.id]}" aria-hidden="true">${i.sigla}</span>
        <div class="inst__info">
          <h3 class="inst__name"></h3>
          <p class="inst__desc"></p>
        </div>
        <div class="inst__balance">
          <p class="inst__value"></p>
          <span class="badge ${on ? 'badge--on' : 'badge--off'}">${on ? 'Conectada' : 'Desconectada'}</span>
        </div>
      </a>`;
    li.querySelector('.inst__name').textContent = i.id;
    li.querySelector('.inst__desc').textContent = on ? `${i.desc} · Gerenciar` : 'Sem compartilhamento';
    li.querySelector('.inst__value').textContent = on ? OFH.moeda(saldos[i.id]) : '—';
    return li;
  }));
}

renderizar();
document.addEventListener('temamudou', renderizar);
window.addEventListener('pageshow', (e) => { if (e.persisted) renderizar(); });

const BCB = 'https://api.bcb.gov.br/dados/serie/bcdata.sgs.';
const INDICADORES = [
  { rotulo: 'Selic (meta, a.a.)', serie: 432, formato: (v) => `${v.toFixed(2).replace('.', ',')}%` },
  { rotulo: 'Dólar (venda)', serie: 1, formato: (v) => `R$ ${v.toFixed(4).replace('.', ',')}` },
];

async function buscarIndicador(ind) {
  const resp = await fetch(`${BCB}${ind.serie}/dados/ultimos/1?formato=json`);
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  const [ponto] = await resp.json();
  const valor = Number(ponto && ponto.valor);
  if (!ponto || Number.isNaN(valor)) throw new Error('resposta vazia');
  return { ...ind, texto: ind.formato(valor), data: ponto.data };
}

async function carregarMercado() {
  const caixa = document.getElementById('mercado');
  try {
    const resultados = await Promise.all(INDICADORES.map(buscarIndicador));
    caixa.replaceChildren(...resultados.map((r) => {
      const div = document.createElement('div');
      div.className = 'mercado__item';
      div.innerHTML = '<p class="mercado__rotulo"></p><p class="mercado__valor"></p><p class="mercado__data"></p>';
      div.children[0].textContent = r.rotulo;
      div.children[1].textContent = r.texto;
      div.children[2].textContent = `Banco Central · ${r.data}`;
      return div;
    }));
  } catch (erro) {
    const p = document.createElement('p');
    p.className = 'mercado__msg';
    p.textContent = 'Não foi possível carregar Selic e dólar agora. Tente novamente mais tarde.';
    caixa.replaceChildren(p);
  }
}

async function carregarPanoramaPix() {
  const container = document.getElementById('pix-dados');
  const fonteEl = document.getElementById('pix-fonte');
  try {
    const url = "https://olinda.bcb.gov.br/olinda/servico/Pix_DadosAbertos/versao/v1/odata/EstatisticasTransacoesPix(Database=@Database)?@Database='202609'&$top=100&$format=json";
    const resp = await fetch(url);
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const json = await resp.json();
    const registros = Array.isArray(json.value) ? json.value : [];
    if (!registros.length) throw new Error('sem registros');

    const totalQtd = registros.reduce((s, r) => s + (Number(r.QUANTIDADE) || 0), 0);
    const totalValor = registros.reduce((s, r) => s + (Number(r.VALOR) || 0), 0);
    const formatCompacto = (n) => new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 }).format(n);

    container.replaceChildren(
      criarStatPix('Transações no período', formatCompacto(totalQtd)),
      criarStatPix('Volume movimentado', `R$ ${formatCompacto(totalValor)}`)
    );
    fonteEl.textContent = 'Fonte: Banco Central do Brasil · API de Dados Abertos do Pix';
  } catch (erro) {
    const p = document.createElement('p');
    p.className = 'mercado__msg';
    p.textContent = 'Dados nacionais do Pix indisponíveis no momento. Consulte o portal de Dados Abertos do Banco Central.';
    container.replaceChildren(p);
  }
}

function criarStatPix(rotulo, valor) {
  const div = document.createElement('div');
  div.className = 'pix__stat';
  div.innerHTML = '<p class="pix__stat-label"></p><p class="pix__stat-val"></p>';
  div.children[0].textContent = rotulo;
  div.children[1].textContent = valor;
  return div;
}

carregarMercado();
carregarPanoramaPix();
