const { saldos, recorrentes: todosRecorrentes, meta: metaDados, linhas } = window.DADOS;
const MES_INICIO = metaDados.mesRef;
let horizonte = 12;
let metas = [];
let grafico = null;

const botoes = document.querySelectorAll('.flx-chip');

function recorrentesAtivos() {
  return todosRecorrentes.filter((r) => OFH.conectada(r.inst));
}

function calcularHistoricoRecente() {
  if (!OFH.conectada('Nubank')) return [];
  const meses = [OFH.somarMeses(MES_INICIO, -3), OFH.somarMeses(MES_INICIO, -2), OFH.somarMeses(MES_INICIO, -1)];
  let saldo = saldos.Nubank;
  const pontos = [];
  for (let i = meses.length - 1; i >= 0; i -= 1) {
    const mesAlvo = meses[i];
    const mesSeguinte = i === meses.length - 1 ? MES_INICIO : meses[i + 1];
    const movSeguinte = linhas
      .filter((l) => l.inst === 'Nubank' && l.mes === mesSeguinte)
      .reduce((s, l) => s + l.valor, 0);
    saldo = Math.round((saldo - movSeguinte) * 100) / 100;
    pontos.unshift({ mes: mesAlvo, rotulo: OFH.rotuloMes(mesAlvo), saldo, historico: true });
  }
  return pontos;
}

function calcularPontos() {
  const saldoInicial = OFH.conectada('Nubank') ? saldos.Nubank : 0;
  const liquido = recorrentesAtivos().reduce((soma, r) => soma + r.valor, 0);
  return Array.from({ length: horizonte }, (_, i) => {
    const mes = OFH.somarMeses(MES_INICIO, i);
    return { mes, rotulo: OFH.rotuloMes(mes), saldo: Math.round((saldoInicial + liquido * i) * 100) / 100, historico: false };
  });
}

const anotacoesGrafico = {
  id: 'anotacoesGrafico',
  afterDatasetsDraw(chart) {
    const { ctx, chartArea, scales } = chart;
    const cores = OFH.cores();
    ctx.save();

    const idxHoje = chart.options.plugins.anotacoesGrafico?.idxHoje;
    if (typeof idxHoje === 'number' && idxHoje >= 0) {
      const x = scales.x.getPixelForValue(idxHoje);
      ctx.strokeStyle = cores.mu;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.moveTo(x, chartArea.top);
      ctx.lineTo(x, chartArea.bottom);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '700 11px Inter, sans-serif';
      ctx.fillStyle = cores.mu;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      ctx.fillText('Hoje', x + 6, chartArea.top + 4);
    }

    ctx.font = '700 12px Inter, sans-serif';
    ctx.fillStyle = cores.wn;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'bottom';
    const largura = chartArea.right - chartArea.left - 16;
    chart.data.datasets.slice(2).forEach((meta) => {
      const val = meta.data.find((v) => v !== null && v !== undefined);
      if (val === undefined) return;
      const y = scales.y.getPixelForValue(val);
      let texto = meta.rotulo || meta.label;
      while (texto.length > 4 && ctx.measureText(texto).width > largura) texto = texto.slice(0, -2).trimEnd() + '…';
      ctx.fillText(texto, chartArea.left + 8, y - 6);
    });

    ctx.restore();
  },
};

function renderizar() {
  const historico = calcularHistoricoRecente();
  const projecao = calcularPontos();
  const ultimo = projecao[projecao.length - 1];
  const cores = OFH.cores();

  document.getElementById('flx-mes').textContent = ultimo.rotulo;
  document.getElementById('flx-saldo').textContent = OFH.moeda(ultimo.saldo);

  const ativos = recorrentesAtivos();
  const lista = document.getElementById('flx-rec-lista');
  if (ativos.length === 0) {
    const li = document.createElement('li');
    li.textContent = 'Nenhum recorrente: conecte o Nubank em Instituições.';
    lista.replaceChildren(li);
  } else {
    lista.replaceChildren(...ativos.map((r) => {
      const li = document.createElement('li');
      const nome = document.createElement('span');
      const valor = document.createElement('strong');
      nome.textContent = r.nome;
      valor.textContent = (r.valor > 0 ? '+' : '') + OFH.moeda(r.valor);
      if (r.valor > 0) valor.className = 'is-pos';
      li.append(nome, valor);
      return li;
    }));
  }

  const aviso = document.getElementById('flx-aviso');
  aviso.hidden = ativos.length > 0;
  aviso.textContent = 'Sem recorrentes, o saldo fica parado. Conecte o Nubank para projetar.';

  const todosPontos = [...historico, ...projecao];
  const idxHoje = historico.length;

  const serieReal = todosPontos.map((p, idx) => (idx <= idxHoje ? p.saldo : null));
  const serieProj = todosPontos.map((p, idx) => (idx >= idxHoje ? p.saldo : null));

  const datasets = [
    {
      label: 'Histórico real',
      data: serieReal,
      borderColor: cores.pri,
      backgroundColor: cores.pri2,
      fill: false,
      tension: 0.18,
      borderWidth: 2.8,
      pointRadius: 4,
      pointHoverRadius: 6,
      pointBackgroundColor: cores.pri,
    },
    {
      label: 'Projeção',
      data: serieProj,
      borderColor: cores.turq,
      backgroundColor: cores.pri2,
      borderDash: [7, 5],
      fill: 'origin',
      tension: 0.1,
      borderWidth: 2.8,
      pointRadius: 3.5,
      pointHoverRadius: 6,
      pointBackgroundColor: cores.turq,
    },
  ];

  metas.forEach((m) => {
    datasets.push({
      label: `Meta ${m.nome}: ${OFH.moeda(m.valor)}`,
      rotulo: `${m.nome}: ${OFH.moeda(m.valor)}`,
      data: todosPontos.map(() => m.valor),
      borderColor: cores.wn,
      borderDash: [5, 5],
      borderWidth: 1.8,
      pointRadius: 0,
      pointHoverRadius: 0,
      fill: false,
    });
  });

  if (grafico) { grafico.destroy(); grafico = null; }
  grafico = new Chart(document.getElementById('grafico-linha'), {
    type: 'line',
    data: { labels: todosPontos.map((p) => p.rotulo.split('/')[0]), datasets },
    options: {
      maintainAspectRatio: false,
      animation: { duration: 250 },
      interaction: { mode: 'index', intersect: false },
      plugins: {
        legend: { display: false },
        anotacoesGrafico: { idxHoje },
        tooltip: {
          callbacks: {
            title: (itens) => todosPontos[itens[0].dataIndex].rotulo,
            label: (c) => {
              if (c.parsed.y === null) return null;
              if (c.dataset.label.startsWith('Meta ')) return c.dataset.label;
              return `${c.dataset.label}: ${OFH.moeda(c.parsed.y)}`;
            },
          },
        },
      },
      scales: {
        x: { title: { display: true, text: 'Mês', color: cores.mu, font: { size: 12 } }, grid: { display: false }, ticks: { color: cores.mu, font: { size: 12 }, maxRotation: 0, autoSkipPadding: 6 }, border: { color: cores.ln } },
        y: {
          beginAtZero: true,
          title: { display: true, text: 'Saldo (R$)', color: cores.mu, font: { size: 12 } },
          grid: { color: cores.ln },
          border: { display: false },
          ticks: { color: cores.mu, font: { size: 11 }, callback: (v) => v.toLocaleString('pt-BR') },
        },
      },
    },
    plugins: [anotacoesGrafico],
  });

  document.getElementById('grafico-linha').setAttribute(
    'aria-label',
    `Gráfico de linha do saldo de ${todosPontos[0].rotulo} a ${ultimo.rotulo}, projetando ${OFH.moeda(ultimo.saldo)}`
  );

  document.getElementById('flx-tabela').innerHTML =
    '<caption>Saldo projetado por mês</caption>' +
    '<tr><th scope="col">Mês</th><th scope="col">Saldo</th></tr>' +
    projecao.map((p) => `<tr><td>${p.rotulo}</td><td>${OFH.moeda(p.saldo)}</td></tr>`).join('');

  atualizarBarrasMetas(ultimo.saldo);
}

function atualizarBarrasMetas(saldoProjetado) {
  document.querySelectorAll('.meta-card').forEach((card) => {
    const alvo = Number(card.dataset.valor) || 1;
    const pct = Math.max(0, Math.min(100, Math.round((saldoProjetado / alvo) * 100)));
    const pctEl = card.querySelector('.meta-prog__pct');
    const fillEl = card.querySelector('.meta-prog__fill');
    if (pctEl) pctEl.textContent = `${pct}%`;
    if (fillEl) fillEl.style.width = `${pct}%`;
  });
}

botoes.forEach((b) => b.addEventListener('click', () => {
  horizonte = Number(b.dataset.meses);
  botoes.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
  renderizar();
}));

const form = document.getElementById('form-meta');
const erro = document.getElementById('meta-erro');
const listaMetas = document.getElementById('metas-lista');
const statusEl = document.getElementById('metas-status');
const btnEnviar = document.getElementById('meta-enviar');

function mostrarErro(texto) {
  erro.textContent = texto;
  erro.hidden = !texto;
}

function mostrarStatus(texto) {
  statusEl.textContent = texto;
  statusEl.hidden = !texto;
}

function lerValor(texto) {
  const n = Number(texto.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, ''));
  return Number.isFinite(n) ? n : NaN;
}

function lerCampos(nomeEl, valorEl, mesEl) {
  const nome = nomeEl.value.trim();
  const valor = lerValor(valorEl.value);
  const mes = mesEl.value.trim();
  if (!nome) return { erro: 'Informe o nome da meta.' };
  if (!(valor > 0)) return { erro: 'Informe um valor maior que zero.' };
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(mes)) return { erro: 'Informe o mês (ex.: 2027-03).' };
  return { nome, valor, mes };
}

async function carregarMetas() {
  if (!OFH_METAS.configurado) {
    mostrarStatus('Back4App não configurado: preencha js/config.js para salvar metas.');
    return;
  }
  try {
    renderMetas(await OFH_METAS.listar());
    mostrarStatus('');
  } catch (e) {
    mostrarStatus(e.message);
  }
}

const CORES_META = ['azul', 'turq', 'amber'];

function renderMetas(lista) {
  metas = Array.isArray(lista) ? lista : [];
  if (!metas.length) {
    listaMetas.innerHTML = '<li class="metas-status" style="grid-column: 1 / -1;">Nenhuma meta cadastrada ainda. Crie sua primeira meta acima.</li>';
    renderizar();
    return;
  }

  listaMetas.replaceChildren(...metas.map((m, idx) => {
    const li = document.createElement('li');
    li.className = 'meta-card';
    li.dataset.valor = String(m.valor);
    const corClasse = CORES_META[idx % CORES_META.length];
    const inicial = (m.nome.trim()[0] || 'M').toUpperCase();

    li.innerHTML = `
      <div class="meta-card__top">
        <span class="meta-card__icon meta-card__icon--${corClasse}" aria-hidden="true">${inicial}</span>
        <div>
          <p class="meta-card__nome"></p>
          <p class="meta-card__sub"></p>
        </div>
      </div>
      <div class="meta-prog">
        <div class="meta-prog__head">
          <span>Progresso estimado</span>
          <span class="meta-prog__pct">0%</span>
        </div>
        <div class="meta-prog__track"><div class="meta-prog__fill" style="width: 0%"></div></div>
      </div>
      <div class="meta-card__acoes">
        <button type="button" class="flx-mini">Editar</button>
        <button type="button" class="flx-mini flx-mini--bad">Excluir</button>
      </div>
    `;
    li.querySelector('.meta-card__nome').textContent = m.nome;
    li.querySelector('.meta-card__sub').textContent = `${OFH.moeda(m.valor)} · ${OFH.rotuloMes(m.mes)}`;
    const [editar, excluir] = li.querySelectorAll('button');
    editar.setAttribute('aria-label', `Editar meta ${m.nome}`);
    excluir.setAttribute('aria-label', `Excluir meta ${m.nome}`);
    editar.addEventListener('click', () => abrirEditar(m, editar));
    excluir.addEventListener('click', () => abrirExcluir(m, excluir));
    return li;
  }));
  renderizar();
}

form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const dados = lerCampos(form.querySelector('#meta-nome'), form.querySelector('#meta-valor'), form.querySelector('#meta-mes'));
  if (dados.erro) return mostrarErro(dados.erro);
  mostrarErro('');
  btnEnviar.disabled = true;
  try {
    await OFH_METAS.criar(dados);
    form.reset();
    await carregarMetas();
    VeltriaUI.toast('Meta adicionada com sucesso.', 'ok');
  } catch (e) {
    mostrarErro(e.message);
  } finally {
    btnEnviar.disabled = false;
  }
});

let origemFoco = null;
let abertoAtual = null;

function abrirModal(modal, foco, origem) {
  origemFoco = origem;
  abertoAtual = modal;
  modal.classList.remove('hidden');
  foco.focus();
}

function fecharModal() {
  if (!abertoAtual) return;
  abertoAtual.classList.add('hidden');
  abertoAtual = null;
  if (origemFoco && document.contains(origemFoco)) origemFoco.focus();
}

document.addEventListener('keydown', (e) => {
  if (!abertoAtual) return;
  if (e.key === 'Escape') { fecharModal(); return; }
  if (e.key !== 'Tab') return;
  const itens = [...abertoAtual.querySelectorAll('input, button')].filter((el) => !el.disabled);
  const primeiro = itens[0];
  const ultimo = itens[itens.length - 1];
  if (e.shiftKey && document.activeElement === primeiro) { e.preventDefault(); ultimo.focus(); }
  else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primeiro.focus(); }
});

document.querySelectorAll('.modal').forEach((m) => m.addEventListener('click', (e) => { if (e.target === m) fecharModal(); }));

const modalEditar = document.getElementById('modal-editar');
const formEditar = document.getElementById('form-editar');
const editarErro = document.getElementById('editar-erro');
const campoNome = document.getElementById('editar-nome');
const campoValor = document.getElementById('editar-valor');
const campoMes = document.getElementById('editar-mes');
const btnSalvar = document.getElementById('editar-salvar');
let metaEditando = null;

function abrirEditar(meta, origem) {
  metaEditando = meta;
  campoNome.value = meta.nome;
  campoValor.value = meta.valor.toFixed(2).replace('.', ',');
  campoMes.value = meta.mes;
  editarErro.hidden = true;
  abrirModal(modalEditar, campoNome, origem);
}

document.getElementById('editar-cancelar').addEventListener('click', fecharModal);
document.getElementById('editar-x').addEventListener('click', fecharModal);

formEditar.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const dados = lerCampos(campoNome, campoValor, campoMes);
  if (dados.erro) { editarErro.textContent = dados.erro; editarErro.hidden = false; return; }
  editarErro.hidden = true;
  btnSalvar.disabled = true;
  try {
    await OFH_METAS.editar(metaEditando.id, dados);
    fecharModal();
    await carregarMetas();
    VeltriaUI.toast('Meta atualizada.', 'ok');
  } catch (e) {
    editarErro.textContent = e.message;
    editarErro.hidden = false;
  } finally {
    btnSalvar.disabled = false;
  }
});

const modalExcluir = document.getElementById('modal-excluir');
const btnExcluir = document.getElementById('excluir-confirmar');
let metaExcluindo = null;

function abrirExcluir(meta, origem) {
  metaExcluindo = meta;
  document.getElementById('excluir-titulo').textContent = `Excluir a meta "${meta.nome}"?`;
  abrirModal(modalExcluir, document.getElementById('excluir-cancelar'), origem);
}

document.getElementById('excluir-cancelar').addEventListener('click', fecharModal);
document.getElementById('excluir-x').addEventListener('click', fecharModal);

btnExcluir.addEventListener('click', async () => {
  btnExcluir.disabled = true;
  try {
    await OFH_METAS.excluir(metaExcluindo.id);
    origemFoco = null;
    fecharModal();
    await carregarMetas();
    VeltriaUI.toast('Meta excluída.', 'aviso');
  } catch (e) {
    fecharModal();
    mostrarStatus(e.message);
  } finally {
    btnExcluir.disabled = false;
  }
});

document.addEventListener('temamudou', renderizar);
window.addEventListener('pageshow', (e) => { if (e.persisted) renderizar(); });
renderizar();
carregarMetas();
