const diasSemana = [
  { nome: 'Domingo', id: 'domingo' },
  { nome: 'Segunda', id: 'segunda' },
  { nome: 'Terça', id: 'terca' },
  { nome: 'Quarta', id: 'quarta' },
  { nome: 'Quinta', id: 'quinta' },
  { nome: 'Sexta', id: 'sexta' },
  { nome: 'Sábado', id: 'sabado' }
];

const temRefeicao = {};
const STORAGE_KEY = 'calculadora-diarias';

// ---------- UTIL ----------
function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL'
  });
}

function calcularHoras(entrada, saida) {
  if (!entrada || !saida) return 0;

  const [h1, m1] = entrada.split(':').map(Number);
  const [h2, m2] = saida.split(':').map(Number);

  let minutos = (h2 * 60 + m2) - (h1 * 60 + m1);
  if (minutos < 0) minutos += 1440;

  return minutos / 60;
}

// ---------- LOCAL STORAGE ----------
function salvarDados() {
  const dados = {
    valorHora: document.getElementById('valorHora').value,
    dias: {}
  };

  diasSemana.forEach(dia => {
    dados.dias[dia.id] = {
      entrada: document.getElementById(`${dia.id}-entrada`).value,
      saida: document.getElementById(`${dia.id}-saida`).value,
      refeicao: temRefeicao[dia.id]
    };
  });

  localStorage.setItem(STORAGE_KEY, JSON.stringify(dados));
}

function carregarDados() {
  const dados = JSON.parse(localStorage.getItem(STORAGE_KEY));
  if (!dados) return;

  document.getElementById('valorHora').value = dados.valorHora || 18.75;

  diasSemana.forEach(dia => {
    const info = dados.dias[dia.id];
    if (!info) return;

    document.getElementById(`${dia.id}-entrada`).value = info.entrada;
    document.getElementById(`${dia.id}-saida`).value = info.saida;

    temRefeicao[dia.id] = info.refeicao;
    atualizarBotaoRefeicao(dia.id);

    calcularValorDia(dia.id);
  });
}

// ---------- CÁLCULOS ----------
function calcularValorDia(diaId) {
  const entrada = document.getElementById(`${diaId}-entrada`).value;
  const saida = document.getElementById(`${diaId}-saida`).value;
  const valorHora = parseFloat(document.getElementById('valorHora').value) || 0;

  let horas = calcularHoras(entrada, saida);
  if (temRefeicao[diaId]) horas = Math.max(0, horas - 1);

  const valor = horas * valorHora;
  document.getElementById(`${diaId}-valor`).textContent = formatarMoeda(valor);

  calcularTotalSemanal();
  salvarDados();
}

function calcularTotalSemanal() {
  let total = 0;

  diasSemana.forEach(dia => {
    const texto = document.getElementById(`${dia.id}-valor`).textContent;
    total += Number(texto.replace(/[^\d,]/g, '').replace(',', '.')) || 0;
  });

  document.getElementById('totalSemanal').textContent = formatarMoeda(total);
}

// ---------- AÇÕES ----------
function diariaCompleta(diaId) {
  document.getElementById(`${diaId}-entrada`).value = '07:00';
  document.getElementById(`${diaId}-saida`).value = '16:00';
  temRefeicao[diaId] = false;
  atualizarBotaoRefeicao(diaId);
  calcularValorDia(diaId);
}

function toggleRefeicao(diaId) {
  temRefeicao[diaId] = !temRefeicao[diaId];
  atualizarBotaoRefeicao(diaId);
  calcularValorDia(diaId);
}

function atualizarBotaoRefeicao(diaId) {
  const btn = document.getElementById(`${diaId}-btn-refeicao`);
  btn.innerHTML = temRefeicao[diaId] ? '🍽️ -1h' : '🍽️ Refeição';
}

function marcarAusente(diaId) {
  document.getElementById(`${diaId}-entrada`).value = '';
  document.getElementById(`${diaId}-saida`).value = '';
  temRefeicao[diaId] = false;
  atualizarBotaoRefeicao(diaId);
  document.getElementById(`${diaId}-valor`).textContent = 'R$ 0,00';
  calcularTotalSemanal();
  salvarDados();
}

function resetarDados() {
  if (!confirm('Deseja realmente limpar todos os dados?')) return;
  localStorage.removeItem(STORAGE_KEY);
  location.reload();
}

// ---------- INTERFACE ----------
function criarInterfaceDias() {
  const container = document.getElementById('diasSemana');

  diasSemana.forEach(dia => {
    temRefeicao[dia.id] = false;

    const div = document.createElement('div');
    div.className = 'dia-row';
    div.innerHTML = `
      <div class="dia-nome">${dia.nome}</div>
      <div class="horarios-container">
        <div class="horario-group">
          <label>Entrada</label>
          <input type="time" id="${dia.id}-entrada" />
        </div>
        <div class="horario-group">
          <label>Saída</label>
          <input type="time" id="${dia.id}-saida" />
        </div>
      </div>
      <div class="botoes-rapidos">
        <button class="btn-rapido btn-diaria-completa" onclick="diariaCompleta('${dia.id}')">✓ Completa</button>
        <button class="btn-rapido btn-refeicao" id="${dia.id}-btn-refeicao" onclick="toggleRefeicao('${dia.id}')">🍽️ Refeição</button>
        <button class="btn-rapido btn-ausente" onclick="marcarAusente('${dia.id}')">✗ Ausente</button>
      </div>
      <div class="valor-dia" id="${dia.id}-valor">R$ 0,00</div>
    `;

    container.appendChild(div);

    document.getElementById(`${dia.id}-entrada`).addEventListener('change', () => calcularValorDia(dia.id));
    document.getElementById(`${dia.id}-saida`).addEventListener('change', () => calcularValorDia(dia.id));
  });
}

// ---------- INIT ----------
document.getElementById('valorHora').addEventListener('input', salvarDados);

criarInterfaceDias();
carregarDados();
