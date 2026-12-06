import { useEffect, useRef, useState } from "react";
import Dither from "./components/Dither.tsx";
import {
  TEST_DURATIONS,
  TEST_WORD_COUNTS,
  formatClock,
  formatElapsed,
  generatePassage
} from "./engine.js";
import { TypingSession } from "./session.js";

const initialOptions = { punctuation: false, numbers: false };
const THEME_STORAGE_KEY = "waffle-theme";

const themes = {
  classic: {
    label: "Classic",
    style: {
      "--page": "#323437", "--surface": "#2c2e31", "--ink": "#d1d0c5",
      "--muted": "#646669", "--muted-strong": "#929497", "--faint": "#4e5053",
      "--line": "#414346", "--accent": "#e2b714", "--accent-soft": "rgba(226,183,20,.12)",
      "--error": "#ca6b74", "--correct": "#d1d0c5"
    }
  },
  cloud: {
    label: "Cloud",
    style: {
      "--page": "#101b2a", "--surface": "#172536", "--ink": "#dce9f5",
      "--muted": "#71869b", "--muted-strong": "#a9bfd2", "--faint": "#2c4054",
      "--line": "#344a60", "--accent": "#a8d5f4", "--accent-soft": "rgba(168,213,244,.15)",
      "--error": "#f08e9f", "--correct": "#e9f2fa"
    }
  },
  ocean: {
    label: "Ocean",
    style: {
      "--page": "#0b1c24", "--surface": "#10272f", "--ink": "#d0e4e3",
      "--muted": "#638087", "--muted-strong": "#9ebabb", "--faint": "#25434a",
      "--line": "#315259", "--accent": "#62d6cf", "--accent-soft": "rgba(98,214,207,.14)",
      "--error": "#f1848e", "--correct": "#e1f2ed"
    }
  },
  rose: {
    label: "Rose",
    style: {
      "--page": "#241b24", "--surface": "#30232e", "--ink": "#f1e1e9",
      "--muted": "#806c7a", "--muted-strong": "#b9a5b2", "--faint": "#493746",
      "--line": "#594353", "--accent": "#f0a9c4", "--accent-soft": "rgba(240,169,196,.14)",
      "--error": "#ff837d", "--correct": "#fae8f0"
    }
  },
  forest: {
    label: "Forest",
    style: {
      "--page": "#17211c", "--surface": "#202d25", "--ink": "#d8e5d8",
      "--muted": "#718477", "--muted-strong": "#a9b9aa", "--faint": "#34443a",
      "--line": "#425348", "--accent": "#b0d78f", "--accent-soft": "rgba(176,215,143,.14)",
      "--error": "#e48a83", "--correct": "#e3eee2"
    }
  },
  paper: {
    label: "Paper",
    style: {
      "--page": "#efede5", "--surface": "#e5e2d9", "--ink": "#4a5150",
      "--muted": "#92978f", "--muted-strong": "#6f7772", "--faint": "#d5d2c8",
      "--line": "#d1cec3", "--accent": "#c27c38", "--accent-soft": "rgba(194,124,56,.14)",
      "--error": "#b94d54", "--correct": "#425954"
    }
  }
};

function readSavedTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return Object.hasOwn(themes, saved) ? saved : "classic";
  } catch {
    return "classic";
  }
}

function makePassage(count, mode, options) {
  let passage = generatePassage();

  if (mode === "words") {
    while (passage.split(/\s+/).length < count) passage += " " + generatePassage();
  }

  if (!options.punctuation) {
    passage = passage.toLowerCase().replace(/[.,!?;:'"]/g, "");
  }

  if (options.numbers) {
    const words = passage.split(" ");
    words.splice(Math.min(8, words.length - 1), 0, String(Math.floor(Math.random() * 900) + 100));
    passage = words.join(" ");
  }

  return mode === "words" ? passage.split(/\s+/).slice(0, count).join(" ") : passage;
}

function wordCount(value) {
  return value.trim().split(/\s+/).filter(Boolean).length;
}

function Stat({ label, value, accent = false, urgent = false, className = "" }) {
  return (
    <div className={`inline-flex items-baseline gap-2 ${className}`}>
      <span className="text-[11px] text-[var(--muted)]">{label}</span>
      <output className={`text-sm tabular-nums transition-colors duration-200 ${accent || urgent ? "text-[var(--accent)]" : "text-[var(--muted-strong)]"} ${urgent ? "animate-[timer-alert_900ms_ease-in-out_infinite]" : ""}`} aria-live="off">
        {value}
      </output>
    </div>
  );
}

export default function App() {
  const [mode, setMode] = useState("time");
  const [count, setCount] = useState(15);
  const [options, setOptions] = useState(initialOptions);
  const [passage, setPassage] = useState(() => makePassage(15, "time", initialOptions));
  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState("ready");
  const [clockNow, setClockNow] = useState(() => performance.now());
  const [isFocused, setIsFocused] = useState(false);
  const [theme, setTheme] = useState(readSavedTheme);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const inputRef = useRef(null);
  const sessionRef = useRef(null);

  if (!sessionRef.current) sessionRef.current = new TypingSession(count, passage, mode);
  const session = sessionRef.current;

  useEffect(() => {
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // The selected theme still works when browser storage is unavailable.
    }
  }, [theme]);

  function focusInput() {
    inputRef.current?.focus({ preventScroll: true });
  }

  function resetTest(nextCount = count, nextMode = mode, nextOptions = options) {
    const selectedMode = nextMode === "words" ? "words" : "time";
    const availableCounts = selectedMode === "words" ? TEST_WORD_COUNTS : TEST_DURATIONS;
    const defaultCount = selectedMode === "words" ? 25 : 15;
    const selectedCount = availableCounts.includes(nextCount) ? nextCount : defaultCount;
    const nextPassage = makePassage(selectedCount, selectedMode, nextOptions);

    sessionRef.current.reset(selectedCount, nextPassage, selectedMode);
    setMode(selectedMode);
    setCount(selectedCount);
    setOptions(nextOptions);
    setPassage(nextPassage);
    setTyped("");
    setPhase("ready");
    setClockNow(performance.now());
    requestAnimationFrame(focusInput);
  }

  function acceptInput(value) {
    const now = performance.now();
    const accepted = sessionRef.current.setTyped(value, now);
    setTyped(sessionRef.current.typed);
    setClockNow(now);
    setPhase(sessionRef.current.phase);
    return accepted;
  }

  useEffect(() => {
    if (phase !== "active" || mode !== "time") return undefined;

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      sessionRef.current.tick(now);
      setClockNow(now);
      if (sessionRef.current.phase === "complete") setPhase("complete");
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [phase, mode]);

  useEffect(() => {
    function handleGlobalKeyDown(event) {
      if (event.key === "Escape" && themeMenuOpen) {
        setThemeMenuOpen(false);
        return;
      }

      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        resetTest();
        return;
      }

      const target = event.target;
      const interactive = target instanceof Element && target.closest(
        "button, a, input, textarea, select, [contenteditable='true']"
      );
      if (interactive || event.altKey || event.ctrlKey || event.metaKey) return;

      if (event.key === "Backspace") {
        event.preventDefault();
        const nextValue = sessionRef.current.typed.slice(0, -1);
        if (inputRef.current) inputRef.current.value = nextValue;
        focusInput();
        acceptInput(nextValue);
        return;
      }

      if (event.key === " " || event.key.length === 1) {
        event.preventDefault();
        const nextValue = sessionRef.current.typed + event.key;
        if (inputRef.current) inputRef.current.value = nextValue;
        focusInput();
        acceptInput(nextValue);
      }
    }

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [mode, count, options, themeMenuOpen]);

  const stats = session.stats(clockNow);
  const remainingMs = session.remainingMs(clockNow);
  const timerValue = mode === "words"
    ? `${wordCount(typed)}/${count}`
    : formatClock(remainingMs);
  const currentStatus = phase === "active"
    ? "keep going"
    : isFocused
      ? "start typing to begin"
      : "click here or press any key to focus";

  function toggleOption(option) {
    resetTest(count, mode, { ...options, [option]: !options[option] });
  }

  function characterClass(index, character) {
    if (index < typed.length) {
      return typed[index] === character ? "text-[var(--correct)]" : "text-[var(--error)] underline decoration-[var(--error)] underline-offset-4";
    }
    if (index === typed.length) {
      return "relative text-[var(--muted)] after:absolute after:-left-[2px] after:top-[3px] after:bottom-[3px] after:w-[2px] after:rounded after:bg-[var(--accent)] after:content-[''] after:animate-[caret-pulse_1.15s_ease-in-out_infinite]";
    }
    return "text-[var(--muted)]";
  }

  return (
    <div
      data-theme={theme}
      style={themes[theme].style}
      className="relative min-h-svh overflow-x-hidden bg-[var(--page)] px-5 text-[var(--ink)] transition-colors duration-700 sm:px-8"
    >
      {theme === "cloud" && (
        <div className="pointer-events-none fixed inset-0 z-0 animate-[fade-in_700ms_ease-out_both] opacity-[0.07]" aria-hidden="true">
          <Dither
            className="h-full w-full"
            waveSpeed={0.025}
            waveFrequency={2.2}
            waveAmplitude={0.28}
            waveColor="#587c9b"
            backgroundColor="#101b2a"
            colorNum={4}
            pixelSize={3}
            ditherMode="bayer4"
            palette={["#101b2a", "#192b3d", "#29425b", "#4c6f8c"]}
            enableMouseInteraction={false}
            intro
          />
        </div>
      )}

      <div className="absolute right-5 top-5 z-20 flex items-center gap-2 sm:right-8 sm:top-[calc(9vh+2px)]">
        <div className="relative">
          <button
            className="inline-flex h-10 items-center gap-2 rounded-md px-2.5 text-[11px] text-[var(--muted-strong)] transition-[color,background-color,transform] duration-200 ease-out hover:-translate-y-px hover:bg-[var(--surface)] hover:text-[var(--accent)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)]"
            onClick={() => setThemeMenuOpen((open) => !open)}
            aria-expanded={themeMenuOpen}
            aria-haspopup="menu"
            type="button"
          >
            <span aria-hidden="true">◐</span><span>theme</span>
          </button>
          {themeMenuOpen && (
            <div
              className="absolute right-0 top-full mt-2 grid w-44 gap-1 rounded-lg border border-white/5 bg-[var(--surface)] p-2 shadow-2xl animate-[menu-pop_180ms_ease-out_both]"
              role="menu"
              aria-label="Choose a theme"
            >
              {Object.entries(themes).map(([value, item]) => (
                <button
                  className={`flex h-9 items-center gap-2.5 rounded px-2 text-left text-[11px] transition-[background-color,color,transform] duration-150 hover:translate-x-0.5 hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--accent)] ${theme === value ? "text-[var(--accent)]" : "text-[var(--muted-strong)]"}`}
                  key={value}
                  onClick={() => {
                    setTheme(value);
                    setThemeMenuOpen(false);
                  }}
                  role="menuitemradio"
                  aria-checked={theme === value}
                  type="button"
                >
                  <span
                    className="size-3 rounded-full border border-white/10"
                    style={{ backgroundColor: item.style["--accent"] }}
                    aria-hidden="true"
                  />
                  <span>{item.label}</span>
                  {theme === value && <span className="ml-auto" aria-hidden="true">✓</span>}
                </button>
              ))}
            </div>
          )}
        </div>
        <button
          className="grid size-10 place-items-center rounded-md text-xl text-[var(--muted-strong)] transition-[color,background-color,transform] duration-200 ease-out hover:-translate-y-px hover:bg-[var(--surface)] hover:text-[var(--accent)] active:rotate-[-35deg] active:scale-90 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)]"
          onClick={() => resetTest()}
          title="Restart test (Ctrl + Enter)"
          aria-label="Restart test"
          type="button"
        >
          ↻
        </button>
      </div>

      <main className="relative z-10 mx-auto flex min-h-svh w-full max-w-[1000px] flex-col">
        <section className="mt-[9vh] flex min-h-11 justify-center" aria-label="Test settings">
          <div className="flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-lg bg-black/15 p-[5px] sm:gap-2">
            <div className="flex items-center gap-0.5" role="group" aria-label="Text options">
              {["punctuation", "numbers"].map((option) => (
                <button
                  className={`min-h-8 rounded px-2.5 text-[11px] transition-[color,background-color,transform] duration-200 ease-out hover:-translate-y-px hover:text-[var(--ink)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${options[option] ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted-strong)]"}`}
                  key={option}
                  onClick={() => toggleOption(option)}
                  aria-pressed={options[option]}
                  type="button"
                >
                  {option === "punctuation" ? ", punctuation" : "# numbers"}
                </button>
              ))}
            </div>

            <span className="mx-1 h-5 w-px bg-[var(--line)]" aria-hidden="true" />

            <div className="flex items-center gap-0.5" role="group" aria-label="Test mode">
              {[
                { value: "time", icon: "◷" },
                { value: "words", icon: "Aa" }
              ].map(({ value, icon }) => (
                <button
                  className={`inline-flex min-h-8 items-center gap-1.5 rounded px-2.5 text-[11px] transition-[color,background-color,transform] duration-200 ease-out hover:-translate-y-px hover:text-[var(--ink)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${mode === value ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted-strong)]"}`}
                  key={value}
                  onClick={() => resetTest(undefined, value)}
                  aria-pressed={mode === value}
                  type="button"
                >
                  <span className="text-[10px] text-[var(--muted)]" aria-hidden="true">{icon}</span>
                  {value}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-0.5" role="group" aria-label={mode === "time" ? "Test duration" : "Word count"}>
              {(mode === "time" ? TEST_DURATIONS : TEST_WORD_COUNTS).map((value) => (
                <button
                  className={`grid min-h-8 min-w-8 place-items-center rounded px-2 text-[11px] tabular-nums transition-[color,background-color,transform] duration-200 ease-out hover:-translate-y-px hover:text-[var(--ink)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${count === value ? "bg-[var(--accent-soft)] text-[var(--accent)]" : "text-[var(--muted-strong)]"}`}
                  key={value}
                  onClick={() => resetTest(value)}
                  aria-pressed={count === value}
                  type="button"
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        </section>

        {phase === "complete" ? (
          <section className="my-auto w-full animate-[fade-up_420ms_cubic-bezier(.2,.8,.2,1)_both] py-[8vh]" aria-labelledby="results-title">
            <span className="text-[11px] text-[var(--muted)]">test complete</span>
            <h1 id="results-title" className="mb-8 mt-3 font-sans text-4xl font-semibold tracking-[-0.065em] sm:text-[42px]">
              your result<span className="text-[var(--accent)]">.</span>
            </h1>
            <div className="mb-8 flex items-baseline gap-3">
              <output className="text-7xl leading-none tracking-[-0.09em] text-[var(--accent)] tabular-nums sm:text-[92px]">
                {Math.round(stats.wpm)}
              </output>
              <span className="text-[13px] text-[var(--muted)]">wpm</span>
            </div>
            <div className="mb-8 flex gap-16 border-t border-[var(--line)] pt-5">
              <div className="flex flex-col gap-2.5">
                <span className="text-[11px] text-[var(--muted)]">accuracy</span>
                <output className="text-[17px] tabular-nums">{Math.round(stats.accuracy)}%</output>
              </div>
              <div className="flex flex-col gap-2.5">
                <span className="text-[11px] text-[var(--muted)]">{mode === "words" ? "words" : "test length"}</span>
                <output className="text-[17px] tabular-nums">{mode === "words" ? count : formatElapsed(session.elapsedMs(clockNow))}</output>
              </div>
            </div>
            <button
              className="inline-flex min-h-11 items-center gap-5 rounded border border-[var(--accent)]/30 bg-[var(--accent-soft)] px-4 text-[11px] text-[var(--accent)] transition-colors hover:border-[var(--accent)]/60 hover:bg-[var(--accent-soft)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--accent)]"
              onClick={() => resetTest()}
              type="button"
            >
              try again <span aria-hidden="true">↻</span>
            </button>
          </section>
        ) : (
          <section
            className="my-auto w-full py-[8vh]"
            aria-label="Typing test"
              data-phase={phase}
              data-urgent={phase === "active" && mode === "time" && remainingMs <= 5000 && remainingMs > 0}
          >
            <div className="mb-3 flex items-baseline gap-7">
              <Stat label="wpm" value={Math.round(stats.wpm)} accent />
              <Stat label="accuracy" value={`${Math.round(stats.accuracy)}%`} />
              <Stat
                label={mode === "words" ? "words" : "time"}
                value={timerValue}
                urgent={phase === "active" && mode === "time" && remainingMs <= 5000}
                className="ml-auto"
              />
            </div>

            <div
              className="relative min-h-[270px] cursor-text touch-manipulation"
              onPointerDown={focusInput}
            >
              <p className="m-0 select-none whitespace-pre-wrap break-words text-[21px] leading-[1.85] tracking-[-0.045em] text-[var(--muted)] sm:text-[25px]">
                {passage.split("").map((character, index) => (
                  <span className={`${characterClass(index, character)} transition-colors duration-150`} key={index}>{character}</span>
                ))}
              </p>
              <textarea
                ref={inputRef}
                className="absolute inset-0 h-full w-full resize-none overflow-hidden border-0 bg-transparent p-0 text-transparent opacity-0 outline-none caret-transparent"
                aria-label="Type the passage shown above"
                autoComplete="off"
                autoCapitalize="off"
                autoCorrect="off"
                spellCheck="false"
                enterKeyHint="done"
                rows={1}
                value={typed}
                onChange={(event) => acceptInput(event.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
              />
            </div>

            <div className="mt-4 flex items-center justify-center gap-2 text-[11px] text-[var(--muted-strong)]" aria-live="polite">
              <span className={`size-[5px] rounded-full ${phase === "active" ? "bg-[var(--accent)]" : "bg-[var(--faint)]"}`} aria-hidden="true" />
              <span>{currentStatus}</span>
            </div>
          </section>
        )}

        <footer className="flex min-h-12 items-center justify-center gap-5 pb-5 text-[10px] text-[var(--muted)] sm:gap-12">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-[var(--line)] px-1.5 py-1 text-[9px] text-[var(--muted-strong)]">ctrl</kbd>
            <span>+</span>
            <kbd className="rounded border border-[var(--line)] px-1.5 py-1 text-[9px] text-[var(--muted-strong)]">enter</kbd>
            <span>restart test</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-[var(--line)] px-1.5 py-1 text-[9px] text-[var(--muted-strong)]">esc</kbd>
            <span>command line</span>
          </span>
        </footer>
      </main>
    </div>
  );
}
