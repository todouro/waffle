import {
  TEST_DURATIONS,
  formatClock,
  formatElapsed,
  generatePassage
} from "./engine.js";
import { TypingSession } from "./session.js";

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

const state = new TypingSession(15, generatePassage());
let characterNodes = [];
let intervalId = null;
let resultsShown = false;

function setDurationButtons() {
  for (const button of elements.durationButtons) {
    const selected = Number(button.dataset.duration) === state.duration;
    button.classList.toggle("is-selected", selected);
    button.setAttribute("aria-pressed", String(selected));
  }
}

function buildPassage() {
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

function renderStats(now = performance.now()) {
  const stats = state.stats(now);
  elements.wpm.textContent = String(Math.round(stats.wpm));
  elements.accuracy.textContent = String(Math.round(stats.accuracy)) + "%";
  elements.timer.textContent = formatClock(state.remainingMs(now));
  return stats;
}

function showResults() {
  if (resultsShown) return;
  resultsShown = true;

  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }

  const now = performance.now();
  const elapsed = state.elapsedMs(now);
  const stats = state.stats(now);

  elements.typingPanel.dataset.phase = "complete";
  elements.resultWpm.textContent = String(Math.round(stats.wpm));
  elements.resultAccuracy.textContent = String(Math.round(stats.accuracy)) + "%";
  elements.resultTime.textContent = formatElapsed(elapsed);
  elements.resultSubtitle.textContent = String(state.duration) + "-second test · session complete";

  elements.typingPanel.hidden = true;
  elements.resultsPanel.hidden = false;
  elements.tryAgain.focus({ preventScroll: true });
}

function updateClock() {
  const now = performance.now();
  state.tick(now);
  renderStats(now);

  if (state.phase === "complete") {
    showResults();
  }
}

function handleInput() {
  if (state.phase === "complete") {
    elements.input.value = state.typed;
    return;
  }

  const previousTyped = state.typed;
  const wasReady = state.phase === "ready";
  const accepted = state.setTyped(elements.input.value, performance.now());

  elements.input.value = state.typed;

  if (!accepted) {
    showResults();
    return;
  }

  updateCharacterStates(previousTyped, state.typed);

  if (wasReady && state.phase === "active") {
    elements.typingPanel.dataset.phase = "active";
    elements.status.textContent = "keep going";
    intervalId = window.setInterval(updateClock, 100);
  }

  renderStats();

  if (state.phase === "complete") {
    showResults();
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
  if (intervalId !== null) {
    window.clearInterval(intervalId);
    intervalId = null;
  }

  state.reset(
    TEST_DURATIONS.includes(nextDuration) ? nextDuration : 15,
    generatePassage()
  );
  resultsShown = false;

  elements.input.value = "";
  elements.typingPanel.hidden = false;
  elements.resultsPanel.hidden = true;
  elements.typingPanel.dataset.phase = "ready";
  elements.status.textContent = "ready when you are";

  setDurationButtons();
  buildPassage();
  renderStats();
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
renderStats();

if (window.matchMedia("(pointer: fine)").matches) {
  focusTypingInput();
}