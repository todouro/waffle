import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import Header from "./components/Header.jsx";
import TestConfig from "./components/TestConfig.jsx";
import TestScreen from "./components/TestScreen.jsx";
import { TEST_DURATIONS, TEST_WORD_COUNTS } from "./engine.js";
import { makePassage } from "./passage.js";
import { readStoredTheme, storeTheme } from "./themes.js";

const SkyBackground = lazy(() => import("./components/SkyBackground.jsx"));

const FOCUS_EVENT = "waffle:focus-input";
const THEME_SHIFT_MS = 700;
const initialOptions = { punctuation: false, numbers: false };

function focusTyping() {
  window.dispatchEvent(new Event(FOCUS_EVENT));
}

/**
 * Waffle.
 *
 * The shell holds the theme and the test configuration. The typing surface
 * lives in its own component so a keystroke never re-renders the chrome.
 */
export default function App() {
  const [theme, setTheme] = useState(readStoredTheme);
  const [mode, setMode] = useState("time");
  const [count, setCount] = useState(15);
  const [options, setOptions] = useState(initialOptions);
  const [passage, setPassage] = useState(() => makePassage(15, "time", initialOptions));
  const [runId, setRunId] = useState(0);
  const [autoFocus, setAutoFocus] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(() =>
    window.matchMedia("(min-width: 760px)").matches
  );

  const appliedTheme = useRef(null);
  const keyboard = useRef(false);

  useEffect(() => {
    const root = document.documentElement;
    const changed = appliedTheme.current !== null && appliedTheme.current !== theme;
    appliedTheme.current = theme;
    root.dataset.theme = theme;
    storeTheme(theme);

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      const page = getComputedStyle(root).getPropertyValue("--page").trim();
      if (page) meta.setAttribute("content", page);
    }

    if (!changed) return undefined;

    root.classList.add("theme-shift");
    const timer = window.setTimeout(() => root.classList.remove("theme-shift"), THEME_SHIFT_MS);
    return () => window.clearTimeout(timer);
  }, [theme]);

  useEffect(() => {
    function handleKeyDown() {
      keyboard.current = true;
    }
    function handlePointerDown() {
      keyboard.current = false;
    }
    document.addEventListener("keydown", handleKeyDown, true);
    document.addEventListener("pointerdown", handlePointerDown, true);
    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
      document.removeEventListener("pointerdown", handlePointerDown, true);
    };
  }, []);

  const startTest = useCallback(
    ({ nextMode = mode, nextCount = count, nextOptions = options }) => {
      const selectedMode = nextMode === "words" ? "words" : "time";
      const validCounts = selectedMode === "words" ? TEST_WORD_COUNTS : TEST_DURATIONS;
      const fallback = selectedMode === "words" ? 25 : 15;
      const selectedCount = validCounts.includes(nextCount) ? nextCount : fallback;
      const selectedOptions = { ...options, ...nextOptions };

      setMode(selectedMode);
      setCount(selectedCount);
      setOptions(selectedOptions);
      setPassage(makePassage(selectedCount, selectedMode, selectedOptions));
      setRunId((id) => id + 1);
    },
    [count, mode, options]
  );

  const restart = useCallback(() => {
    setPassage(makePassage(count, mode, options));
    setRunId((id) => id + 1);
    setAutoFocus(true);
  }, [count, mode, options]);

  /**
   * A pointer driven change hands the focus back to the passage, while a
   * keyboard driven one leaves it on the control the user is working with.
   */
  const afterConfigChange = useCallback(() => {
    const fromKeyboard = keyboard.current;
    setAutoFocus(!fromKeyboard);
  }, []);

  const handleModeChange = useCallback(
    (nextMode) => {
      startTest({ nextMode });
      afterConfigChange();
    },
    [afterConfigChange, startTest]
  );

  const handleCountChange = useCallback(
    (nextCount) => {
      startTest({ nextCount });
      afterConfigChange();
    },
    [afterConfigChange, startTest]
  );

  const handleOptionToggle = useCallback(
    (option) => {
      startTest({ nextOptions: { ...options, [option]: !options[option] } });
      afterConfigChange();
    },
    [afterConfigChange, options, startTest]
  );

  const handleThemeChange = useCallback((nextTheme) => {
    setTheme(nextTheme);
    focusTyping();
  }, []);

  const handleToggleSettings = useCallback(() => {
    if (settingsOpen) focusTyping();
    setSettingsOpen(!settingsOpen);
  }, [settingsOpen]);

  return (
    <div className="relative flex min-h-svh flex-col overflow-x-hidden bg-[var(--page)] text-[var(--ink)]">
      {theme === "sky" && (
        <div className="sky-layer" aria-hidden="true">
          <Suspense fallback={null}>
            <SkyBackground />
          </Suspense>
          <div className="sky-scrim" />
        </div>
      )}

      <Header
        theme={theme}
        onThemeChange={handleThemeChange}
        onRestart={restart}
        settingsOpen={settingsOpen}
        onToggleSettings={handleToggleSettings}
      />

      <main className="relative z-10 mx-auto flex w-full max-w-[1080px] flex-1 flex-col px-5 sm:px-8">
        <div className="toolbar-slot" data-open={settingsOpen}>
          <div className="flex justify-center py-5 sm:py-7">
            <TestConfig
              mode={mode}
              count={count}
              options={options}
              onModeChange={handleModeChange}
              onCountChange={handleCountChange}
              onOptionToggle={handleOptionToggle}
            />
          </div>
        </div>

        <TestScreen
          key={runId}
          passage={passage}
          mode={mode}
          count={count}
          onRestart={restart}
          autoFocus={autoFocus}
        />
      </main>

      <footer className="relative z-10 mx-auto flex w-full max-w-[1080px] flex-wrap items-center justify-center gap-x-6 gap-y-2 px-5 pb-6 text-[10.5px] text-[var(--muted)] sm:px-8">
        <span className="inline-flex items-center gap-1.5">
          <kbd className="kbd">ctrl</kbd>
          <span>+</span>
          <kbd className="kbd">enter</kbd>
          <span>restart</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <kbd className="kbd">esc</kbd>
          <span>close menu</span>
        </span>
      </footer>
    </div>
  );
}
