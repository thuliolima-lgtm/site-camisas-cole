const TIMES = [
  { id: 1, team: "Brasil", colors: ["#f5d928", "#168c45"], pattern: "plain" },
  { id: 2, team: "Argentina", colors: ["#75c5e8", "#fff"], pattern: "stripes" },
  { id: 3, team: "Alemanha", colors: ["#171717", "#e4d8bc"], pattern: "plain" },
  { id: 4, team: "França", colors: ["#172e70", "#fff"], pattern: "stripes" },
  { id: 5, team: "Portugal", colors: ["#c51d2c", "#188447"], pattern: "band" },
  { id: 6, team: "Espanha", colors: ["#c51d2c", "#f5cf35"], pattern: "band" },
  { id: 7, team: "Flamengo", colors: ["#d71920", "#111"], pattern: "stripes" },
  { id: 8, team: "Corinthians", colors: ["#eee", "#161616"], pattern: "plain" },
  { id: 9, team: "Palmeiras", colors: ["#087b46", "#f2f2f2"], pattern: "plain" },
  { id: 10, team: "Santos", colors: ["#f4f4f4", "#161616"], pattern: "plain" },
  { id: 11, team: "São Paulo", colors: ["#eee", "#d71920"], pattern: "band" },
  { id: 12, team: "Barcelona", colors: ["#172b75", "#b51d3b"], pattern: "stripes" },
  { id: 13, team: "Real Madrid", colors: ["#f5f3ed", "#b9a36a"], pattern: "plain" },
  { id: 14, team: "Man. City", colors: ["#79c9e8", "#fff"], pattern: "plain" },
  { id: 15, team: "Liverpool", colors: ["#c8102e", "#f2f2f2"], pattern: "plain" },
  { id: 16, team: "Boca Juniors", colors: ["#102c68", "#f4cf35"], pattern: "band" },
  { id: 17, team: "Milan", colors: ["#c51d2c", "#111"], pattern: "stripes" },
  { id: 18, team: "PSG", colors: ["#172b55", "#e83b5b"], pattern: "band" },
  { id: 19, team: "Ajax", colors: ["#e6e6e6", "#d71920"], pattern: "band" },
  { id: 20, team: "Bayern", colors: ["#d71920", "#fff"], pattern: "stripes" }
];

const $ = id => document.getElementById(id);

let firstCard = null;
let secondCard = null;
let lockBoard = false;
let moves = 0;
let matches = 0;
let totalPairs = 8;

let timerInterval = null;
let secondsElapsed = 0;
let timerStarted = false;

function toast(msg) {
  const el = $("toast");
  if (!el) return;
  el.textContent = msg;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 3000);
}

function formatarTempo(sec) {
  const m = String(Math.floor(sec / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${m}:${s}`;
}

function iniciarCronometro() {
  if (timerStarted) return;
  timerStarted = true;
  secondsElapsed = 0;
  clearInterval(timerInterval);
  timerInterval = setInterval(() => {
    secondsElapsed++;
    $("timer").textContent = formatarTempo(secondsElapsed);
  }, 1000);
}

function pararCronometro() {
  clearInterval(timerInterval);
  timerStarted = false;
}

function desenho(c) {
  const uid = "g" + Math.random().toString(36).slice(2, 10);
  let extra = c.pattern === "stripes" 
    ? `<path d="M48 18h14v92H48zM78 18h14v92H78z" fill="${c.colors[1]}"/>` 
    : c.pattern === "band" 
    ? `<path d="M25 55h90v23H25z" fill="${c.colors[1]}"/>` 
    : "";

  return `<svg viewBox="0 0 140 150" xmlns="http://www.w3.org/2000/svg" role="img">
    <defs>
      <linearGradient id="${uid}" x1="0" y1="0" x2="1" y2="1">
        <stop stop-color="${c.colors[0]}"/>
        <stop offset="1" stop-color="${c.colors[0]}" stop-opacity=".76"/>
      </linearGradient>
    </defs>
    <path d="M43 13 20 24 4 58l20 11 10-17v83h72V52l10 17 20-11-16-34-23-11-13 13H56z" fill="url(#${uid})" stroke="#ffffff55" stroke-width="2"/>
    ${extra}
    <path d="M53 13q17 17 34 0" fill="none" stroke="${c.colors[1]}" stroke-width="6"/>
    <path d="M59 30h22v16H59z" fill="${c.colors[1]}" opacity=".85"/>
    <text x="70" y="96" text-anchor="middle" font-size="22" font-weight="900" fill="${c.colors[1]}" font-family="Arial">10</text>
  </svg>`;
}

function iniciarJogo() {
  const grid = $("memoryGrid");
  const diffSelect = $("difficultySelect");
  if (!grid || !diffSelect) return;

  pararCronometro();
  $("timer").textContent = "00:00";

  const diff = diffSelect.value;
  if (diff === "easy") totalPairs = 6;
  else if (diff === "medium") totalPairs = 8;
  else if (diff === "hard") totalPairs = 12;

  grid.className = `memory-grid ${diff}`;
  grid.innerHTML = "";

  firstCard = null;
  secondCard = null;
  lockBoard = false;
  moves = 0;
  matches = 0;

  $("moves").textContent = "0";
  $("matches").textContent = `0 / ${totalPairs}`;

  const timesEmbaralhados = [...TIMES].sort(() => Math.random() - 0.5);
  const selecionados = timesEmbaralhados.slice(0, totalPairs);
  const cartas = [...selecionados, ...selecionados].sort(() => Math.random() - 0.5);

  cartas.forEach(item => {
    const card = document.createElement("div");
    card.classList.add("memory-card");
    card.dataset.team = item.team;

    card.innerHTML = `
      <div class="card-face card-front">CR</div>
      <div class="card-face card-back">
        ${desenho(item)}
        <span>${item.team}</span>
      </div>
    `;

    card.addEventListener("click", virarCarta);
    grid.appendChild(card);
  });
}

function virarCarta() {
  if (lockBoard || this === firstCard || this.classList.contains("matched")) return;

  iniciarCronometro();
  this.classList.add("flip");

  if (!firstCard) {
    firstCard = this;
    return;
  }

  secondCard = this;
  moves++;
  $("moves").textContent = moves;

  verificarPar();
}

function verificarPar() {
  const ehIgual = firstCard.dataset.team === secondCard.dataset.team;

  if (ehIgual) {
    firstCard.classList.add("matched");
    secondCard.classList.add("matched");
    matches++;
    $("matches").textContent = `${matches} / ${totalPairs}`;
    resetarRodada();

    if (matches === totalPairs) {
      pararCronometro();
      setTimeout(exibirModalVitoria, 400);
    }
  } else {
    lockBoard = true;
    setTimeout(() => {
      firstCard.classList.remove("flip");
      secondCard.classList.remove("flip");
      resetarRodada();
    }, 900);
  }
}

function resetarRodada() {
  [firstCard, secondCard] = [null, null];
  lockBoard = false;
}

function exibirModalVitoria() {
  $("winTime").textContent = formatarTempo(secondsElapsed);
  $("winMoves").textContent = moves;
  $("playerNameInput").value = "";
  $("winModal").classList.add("active");
  $("playerNameInput").focus();
}

function obterRanking() {
  try {
    return JSON.parse(localStorage.getItem("camisaRara_ranking")) || [];
  } catch(e) {
    return [];
  }
}

function salvarResultadoRanking(nome, tempo, jogadas) {
  const diffSelect = $("difficultySelect");
  const diffMap = { easy: "Fácil", medium: "Médio", hard: "Difícil" };
  const ranking = obterRanking();

  ranking.push({
    nome: nome || "Anônimo",
    dificuldade: diffMap[diffSelect.value] || "Médio",
    tempo: tempo,
    jogadas: jogadas,
    data: new Date().toLocaleDateString("pt-BR")
  });

  ranking.sort((a, b) => a.tempo - b.tempo || a.jogadas - b.jogadas);
  localStorage.setItem("camisaRara_ranking", JSON.stringify(ranking.slice(0, 10)));
}

function renderizarRanking() {
  const container = $("rankingList");
  const ranking = obterRanking();

  if (ranking.length === 0) {
    container.innerHTML = `<p style="text-align:center; color:var(--muted); padding:20px; font-size:12px;">Nenhum registro encontrado ainda. Jogue uma partida!</p>`;
    return;
  }

  container.innerHTML = ranking.map((item, index) => `
    <div class="ranking-item">
      <span class="rank-num">#${index + 1}</span>
      <div class="rank-details">
        <strong>${item.nome}</strong>
        <small>${item.dificuldade} • ${item.data}</small>
      </div>
      <div class="rank-stats">
        <span>⏱️ ${formatarTempo(item.tempo)}</span><br>
        <small style="color:var(--muted);">${item.jogadas} jogadas</small>
      </div>
    </div>
  `).join('');
}

// INICIALIZAÇÃO SEGURA
function configurarEventos() {
  const restartBtn = $("restartBtn");
  const diffSelect = $("difficultySelect");
  const openRankingBtn = $("openRankingBtn");
  const closeRankingBtn = $("closeRankingBtn");
  const clearRankingBtn = $("clearRankingBtn");
  const rankingModal = $("rankingModal");
  const saveScoreBtn = $("saveScoreBtn");
  const winModal = $("winModal");

  if (restartBtn) restartBtn.addEventListener("click", iniciarJogo);
  if (diffSelect) diffSelect.addEventListener("change", iniciarJogo);

  if (openRankingBtn) {
    openRankingBtn.addEventListener("click", () => {
      renderizarRanking();
      rankingModal.classList.add("active");
    });
  }

  if (closeRankingBtn) {
    closeRankingBtn.addEventListener("click", () => {
      rankingModal.classList.remove("active");
    });
  }

  if (clearRankingBtn) {
    clearRankingBtn.addEventListener("click", () => {
      localStorage.removeItem("camisaRara_ranking");
      renderizarRanking();
      toast("Ranking limpo!");
    });
  }

  if (saveScoreBtn) {
    saveScoreBtn.addEventListener("click", () => {
      const nomeInput = $("playerNameInput").value.trim();
      salvarResultadoRanking(nomeInput, secondsElapsed, moves);
      winModal.classList.remove("active");
      renderizarRanking();
      rankingModal.classList.add("active");
      toast("Pontuação salva no ranking!");
    });
  }

  iniciarJogo();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", configurarEventos);
} else {
  configurarEventos();
}