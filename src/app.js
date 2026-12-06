import {
  TEST_DURATIONS,
  calculateStats,
  formatClock,
  formatElapsed,
  generatePassage
} from "./engine.js";

const elements = {
  typingPanel: document.querySelector("#typing-panel"),
  resultsPanel: document.querySelector("#results-panel"),
  passageWindow: document.querySelector("#passage-window"),
  passageText: document.querySelector("#passage-text"),
  input: document.querySelector("#typing-input"),
  wpm: document.querySelector("#wpm-value"),
  accuracy: document.querySelector("#accuracy-value"),
  timer: document.querySelector("#timer-value"),
  status: document.querySelector("#status-text"),
  resultWpm: document.querySelector("#result-wpm"),
  resultAccuracy: document.querySelector("#result-accuracy"),
  resultTime: document.querySelector("#result-time"),
  resultSubtitle: document.querySelector("#results-subtitle"),
  restartTop: document.querySelector("#restart-top"),
  tryAgain: document.querySelector("#try-again"),
  durationButtons: Array.from(document.querySelectorAll("[data-duration]"))
};

const state = {
  duration: 15,
  passage: "",
  typed: "",
  phase: "ready",
  startedAt: null,
  endedAt: null,
  intervalId: null
};

let characterNodes = [];

function setDurationButtons() {
  for (const button of elements.durationButtons) {
    const selected = Number(button.dataset.duration) === state.duration;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
}

function buildPassage() {
  state.passage = generatePassage();
  elements.passageText.replaceChildren();
  characterNodes = [];

  const fragment = document.createDocumentFragment();

  for (const character of state.passage) {
    const span = document.createElement("span");
    span.className = "char";
    span.textContent = character;
    fragment.append(span);
    characterNodes.push(span);
  }

  elements.passageText.append(fragment);
  updateCharacterStates("", "");
}

function updateCharacterStates(previousTyped, nextTyped) {
  let firstChanged = 0;
  const shortest = Math.min(previousTyped.length, nextTyped.length);

  while (
    firstChanged < shortest &&
    previousTyped[firstChanged] === nextTyped[firstChanged]
  ) {
    firstChanged += 1;
  }

  const end = Math.min(
    characterNodes.length,
    Math.max(previousTyped.length, nextTyped.length) + 1
  );

  for (let index = firstChanged; index < end; index += 1) {
    const node = characterNodes[index];

    if (index < nextTyped.length) {
      node.className = nextTyped[index] === state.passage[index]
        ? "char correct"
        : "char incorrect";
    } else if (index === nextTyped.length) {
      node.className = "char current";
    } else {
      node.className = "char";
    }
  }
}

function updateStats(elapsedMs, remainingMs) {
  const stats = calculateStats(state.typed, state.passage, elapsedMs);
  elements.wpm.textContent = String(Math.round(stats.wpm));
  elements.accuracy.textContent = String(Math.round(stats.accuracy)) + "%";
  elements.timer.textContent = formatClock(remainingMs);
  return stats;
}

function startTest() {
  if (state.phase !== "ready") return;

  state.phase = "active";
  state.startedAt = performance.now();
  elements.typingPanel.dataset.phase = "active";
  elements.status.textContent = "keep going";
  state.intervalId = window.setInterval(updateClock, 100);
  updateClock();
}

function updateClock() {
  if (state.phase !== "active" || state.startedAt === null) return;

  const elapsed = performance.now() - state.startedAt;
  const remaining = state.duration * 1000 - elapsed;

  if (remaining <= 0) {
    finishTest();
    return;
  }

  updateStats(elapsed, remaining);
}

function finishTest() {
  if (state.phase === "complete") return;

  if (state.intervalId !== null) {
    window.clearInterval(state.intervalId);
    state.intervalId = null;
  }

  state.endedAt = performance.now();
  state.phase = "complete";
  elements.typingPanel.dataset.phase = "complete";

  const elapsed = state.startedAt === null ? 0 : state.endedAt - state.startedAt;
  const stats = updateStats(elapsed, 0);

  elements.resultWpm.textContent = String(Math.round(stats.wpm));
  elements.resultAccuracy.textContent = String(Math.round(stats.accuracy)) + "%";
  elements.resultTime.textContent = formatElapsed(elapsed);
  elements.resultSubtitle.textContent = String(state.duration) + "-second test · session complete";

  elements.typingPanel.hidden = true;
  elements.resultsPanel.hidden = false;
  elements.tryAgain.focus({ preventScroll: true });
}

function handleInput() {
  if (state.phase === "complete") {
    elements.input.value = state.typed;
    return;
  }

  if (
    state.phase === "active" &&
    state.startedAt !== null &&
    performance.now() - state.startedAt >= state.duration * 1000
  ) {
    elements.input.value = state.typed;
    finishTest();
    return;
  }

  const nextTyped = elements.input.value.slice(0, state.passage.length);
  elements.input.value = nextTyped;

  if (nextTyped.length > 0 && state.phase === "ready") {
    startTest();
  }

  const previousTyped = state.typed;
  state.typed = nextTyped;
  updateCharacterStates(previousTyped, nextTyped);

  const elapsed = state.startedAt === null ? 0 : performance.now() - state.startedAt;
  const remaining = Math.max(0, state.duration * 1000 - elapsed);
  updateStats(elapsed, remaining);

  if (state.typed.length === state.passage.length) {
    finishTest();
  }
}

function focusTypingInput() {
  if (state.phase !== "complete") {
    elements.input.focus({ preventScroll: true });
    const end = elements.input.value.length;
    elements.input.setSelectionRange(end, end);
  }
}

function resetTest(nextDuration = state.duration) {
  if (state.intervalId !== null) {
    window.clearInterval(state.intervalId);
    state.intervalId = null;
  }

  state.duration = TEST_DURATIONS.includes(nextDuration) ? nextDuration : 15;
  state.typed = "";
  state.phase = "ready";
  state.startedAt = null;
  state.endedAt = null;

  elements.input.value = "";
  elements.typingPanel.hidden = false;
  elements.resultsPanel.hidden = true;
  elements.typingPanel.dataset.phase = "ready";
  elements.status.textContent = "ready when you are";

  setDurationButtons();
  buildPassage();
  updateStats(0, state.duration * 1000);
  focusTypingInput();
}

elements.input.addEventListener("input", handleInput);
elements.passageWindow.addEventListener("pointerdown", focusTypingInput);

for (const button of elements.durationButtons) {
  button.addEventListener("click", () => {
    resetTest(Number(button.dataset.duration));
  });
}

elements.restartTop.addEventListener("click", () => resetTest());
elements.tryAgain.addEventListener("click", () => resetTest());

document.addEventListener("keydown", (event) => {
  if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
    event.preventDefault();
    resetTest();
    return;
  }

  const target = event.target;
  const isInteractive = target instanceof Element &&
    target.closest("button, a, input, textarea, select, [contenteditable='true']");

  if (isInteractive || event.altKey || event.ctrlKey || event.metaKey) return;
  if (event.key === "Backspace") {
    event.preventDefault();
    focusTypingInput();
    elements.input.value = elements.input.value.slice(0, -1);
    handleInput();
    return;
  }

  if (event.key === " " || event.key.length === 1) {
    event.preventDefault();
    focusTypingInput();
    elements.input.value += event.key;
    handleInput();
  }
});

setDurationButtons();
buildPassage();
updateStats(0, state.duration * 1000);

if (window.matchMedia("(pointer: fine)").matches) {
  focusTypingInput();
}