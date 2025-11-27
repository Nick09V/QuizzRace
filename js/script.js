// Variables de estado
const heroPlay = document.getElementById("heroPlay");
const playersScreen = document.getElementById("playersScreen");
const startGameBtn = document.getElementById("startGameBtn");
const inputP1 = document.getElementById("inputP1");
const inputP2 = document.getElementById("inputP2");

const gameArea = document.getElementById("gameArea");
const questionTitle = document.getElementById("questionTitle");
const questionSubtitle = document.getElementById("questionSubtitle");
const answersEl = document.getElementById("answers");
const promptEl = document.getElementById("prompt");

const raceArea = document.getElementById("raceArea");
const raceP1 = document.getElementById("raceP1");
const raceP2 = document.getElementById("raceP2");
const raceScore1 = document.getElementById("raceScore1");
const raceScore2 = document.getElementById("raceScore2");

const resultArea = document.getElementById("resultArea");
const winnerBox = document.getElementById("winnerBox");
const btnRestart = document.getElementById("btnRestart");

let players = [
  { name: "Jugador 1", score: 0, key: "1" },
  { name: "Jugador 2", score: 0, key: "2" },
];
let currentQuestionIndex = 0;
let buzzed = null; // 1 or 2
let allowAnswer = false;

// preguntas de ejemplo
const questions = [
  {
    q: "¿De qué color es un guineo?",
    a: ["ROJO", "AMARILLO", "VERDE", "MORADO"],
    correct: 1,
    sub: "El guineo es una fruta que aporta hierro",
  },
  {
    q: "¿Cuál es la capital de Chile?",
    a: ["Lima", "Bogotá", "Santiago", "Quito"],
    correct: 2,
    sub: "Santiago es la capital",
  },
  { q: "¿2 + 2 = ?", a: ["3", "4", "5", "6"], correct: 1, sub: "Suma básica" },
  {
    q: "¿Color del cielo?",
    a: ["Azul", "Rojo", "Verde", "Negro"],
    correct: 0,
    sub: "",
  },
  {
    q: "¿Qué hace un programador?",
    a: ["Cocinar", "Escribir código", "Bailar", "Dormir"],
    correct: 1,
    sub: "",
  },
];

// ciclo: 3 preguntas, luego mini-juego, luego repetir hasta acabar

heroPlay &&
  heroPlay.addEventListener("click", () => {
    // ocultar secciones iniciales y mostrar pantalla jugadores
    document.querySelector(".hero")?.classList.add("hidden");
    document.querySelector(".rules")?.classList.add("hidden");
    playersScreen.classList.remove("hidden");
  });
startGameBtn.addEventListener("click", startGame);
btnRestart && btnRestart.addEventListener("click", () => location.reload());

function startGame() {
  players[0].name = inputP1.value.trim() || "Jugador 1";
  players[1].name = inputP2.value.trim() || "Jugador 2";
  document.getElementById("p1name").textContent = players[0].name;
  document.getElementById("p2name").textContent = players[1].name;
  // reset estado base
  currentQuestionIndex = 0;
  players.forEach((p) => (p.score = 0));
  updateScores();
  buzzed = null;
  allowAnswer = false;
  playersScreen.classList.add("hidden");
  gameArea.classList.remove("hidden");
  promptEl.textContent = '⚡ ¡Presiona "1" o "2" para responder primero!';
  renderQuestion();
}

function renderQuestion() {
  if (currentQuestionIndex >= questions.length) {
    endGame();
    return;
  }
  const q = questions[currentQuestionIndex];
  questionTitle.textContent = q.q;
  questionSubtitle.textContent = q.sub || "";
  answersEl.innerHTML = "";
  q.a.forEach((opt, i) => {
    const b = document.createElement("button");
    b.className =
      "answerBtn " + ["red", "yellow", "green", "purple"][i] || "answerBtn";
    b.textContent = opt;
    b.disabled = true;
    b.addEventListener("click", () => selectAnswer(i));
    answersEl.appendChild(b);
  });
  buzzed = null;
  allowAnswer = false;
}

// escucha de teclas (buzzer)
window.addEventListener("keydown", (e) => {
  if (playersScreen && !playersScreen.classList.contains("hidden")) return;
  if (resultArea && !resultArea.classList.contains("hidden")) return;
  if (gameArea.classList.contains("hidden")) return;
  if (e.key === "1" || e.key === "2") {
    if (!buzzed) {
      buzzed = e.key === "1" ? 1 : 2;
      promptEl.textContent =
        players[buzzed - 1].name + " ha presionado primero. Elige respuesta.";
      // habilitar botones
      Array.from(answersEl.children).forEach((btn) => (btn.disabled = false));
      allowAnswer = true;
    }
  }
});

function selectAnswer(index) {
  if (!allowAnswer || !buzzed) return;
  // prevenir doble click
  allowAnswer = false;
  Array.from(answersEl.children).forEach((btn) => (btn.disabled = true));
  const q = questions[currentQuestionIndex];
  const player = players[buzzed - 1];
  if (index === q.correct) {
    player.score += 100;
    updateScores();
    promptEl.textContent = player.name + " respondió CORRECTO +100 pts";
  } else {
    promptEl.textContent = player.name + " respondió MAL";
  }
  // avanzar pregunta
  currentQuestionIndex++;
  // cada 3 preguntas lanzar carrera
  if (currentQuestionIndex % 3 === 0) {
    // pequeña espera para ver mensaje
    setTimeout(() => startRaceMiniGame(), 900);
  } else {
    setTimeout(() => {
      renderQuestion();
      promptEl.textContent = '⚡ ¡Presiona "1" o "2" para responder primero!';
    }, 900);
  }
}

function updateScores() {
  document.getElementById("p1score").textContent = players[0].score + " pts";
  document.getElementById("p2score").textContent = players[1].score + " pts";
}

// Mini-juego: carrera de 5 pulsaciones por jugador para avanzar
function startRaceMiniGame() {
  gameArea.classList.add("hidden");
  raceArea.classList.remove("hidden");
  // reset visual progress
  setRaceProgress(1, 0);
  setRaceProgress(2, 0);
  let s1 = 0,
    s2 = 0;
  raceScore1.textContent = s1;
  raceScore2.textContent = s2;
  let needed = 15; // número de pulsaciones para ganar
  // escucha única: eliminar listener previo si existe
  if (window.__onRaceKey)
    window.removeEventListener("keydown", window.__onRaceKey);

  window.__onRaceKey = function onRaceKey(e) {
    if (e.key === "1") {
      s1++;
      raceScore1.textContent = s1;
      const pct = Math.min(100, Math.round((s1 / needed) * 100));
      setRaceProgress(1, pct);
    }
    if (e.key === "2") {
      s2++;
      raceScore2.textContent = s2;
      const pct = Math.min(100, Math.round((s2 / needed) * 100));
      setRaceProgress(2, pct);
    }
    if (s1 >= needed || s2 >= needed) {
      window.removeEventListener("keydown", window.__onRaceKey);
      window.__onRaceKey = null;
      if (s1 > s2) players[0].score += 200;
      else if (s2 > s1) players[1].score += 200;
      updateScores();
      setTimeout(() => {
        raceArea.classList.add("hidden");
        gameArea.classList.remove("hidden");
        promptEl.textContent = '⚡ ¡Presiona "1" o "2" para responder primero!';
        // continuar las preguntas
        renderQuestion();
      }, 800);
    }
  };

  window.addEventListener("keydown", window.__onRaceKey);
}

// helper para actualizar progreso de la carrera
function setRaceProgress(playerIndex, pct) {
  const el = playerIndex === 1 ? raceP1 : raceP2;
  el.style.setProperty("--progress", pct + "%");
  const car = el.querySelector(".car");
  if (car) car.style.left = Math.min(92, Math.max(2, pct - 2)) + "%";
}

function endGame() {
  gameArea.classList.add("hidden");
  raceArea.classList.add("hidden");
  resultArea.classList.remove("hidden");
  const winner = players[0].score >= players[1].score ? players[0] : players[1];
  winnerBox.innerHTML = `<strong>${winner.name}</strong><div>${winner.score} pts</div>`;
}

// expose some helpers for dev
window.__qr = { players, questions };
