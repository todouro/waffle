import { useCallback, useEffect, useRef, useState } from "react";
import Passage from "./Passage.jsx";
import Results from "./Results.jsx";
import StatsBar from "./StatsBar.jsx";
import { TypingSession } from "../session.js";
import { formatClock, formatElapsed } from "../engine.js";
import { countWords } from "../passage.js";

const FOCUS_EVENT = "waffle:focus-input";
const URGENT_MS = 5000;

/**
 * The typing surface.
 *
 * Owns the session, the live statistics and the keyboard handling. Everything
 * above it in the tree stays untouched while the user types.
 */
export default function TestScreen({ passage, mode, count, onRestart, autoFocus = false }) {
  const sessionRef = useRef(null);
  if (!sessionRef.current) sessionRef.current = new TypingSession(count, passage, mode);
  const session = sessionRef.current;

  const [typed, setTyped] = useState("");
  const [phase, setPhase] = useState("ready");
  const [clockNow, setClockNow] = useState(() => performance.now());
  const [focused, setFocused] = useState(false);
  const inputRef = useRef(null);

  const focusInput = useCallback(() => {
    inputRef.current?.focus({ preventScroll: true });
  }, []);

  const acceptInput = useCallback(
    (value) => {
      const now = performance.now();
      session.setTyped(value, now);
      setTyped(session.typed);
      setClockNow(now);
      setPhase(session.phase);
    },
    [session]
  );

  useEffect(() => {
    if (!autoFocus) return undefined;
    const frame = window.requestAnimationFrame(focusInput);
    return () => window.cancelAnimationFrame(frame);
  }, [autoFocus, focusInput]);

  useEffect(() => {
    function handleFocusRequest() {
      focusInput();
    }
    window.addEventListener(FOCUS_EVENT, handleFocusRequest);
    return () => window.removeEventListener(FOCUS_EVENT, handleFocusRequest);
  }, [focusInput]);

  useEffect(() => {
    if (phase !== "active" || mode !== "time") return undefined;

    const intervalId = window.setInterval(() => {
      const now = performance.now();
      session.tick(now);
      setClockNow(now);
      if (session.phase === "complete") setPhase("complete");
    }, 100);

    return () => window.clearInterval(intervalId);
  }, [phase, mode, session]);

  useEffect(() => {
    function handleGlobalKeyDown(event) {
      if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        onRestart();
        return;
      }

      if (event.ctrlKey || event.metaKey || event.altKey) return;

      const target = event.target;
      const interactive =
        target instanceof Element &&
        target.closest("button, a, input, textarea, select, [contenteditable='true']");
      if (interactive) return;

      if (event.key === "Backspace") {
        event.preventDefault();
        const nextValue = session.typed.slice(0, -1);
        if (inputRef.current) inputRef.current.value = nextValue;
        focusInput();
        acceptInput(nextValue);
        return;
      }

      if (event.key === " " || event.key.length === 1) {
        event.preventDefault();
        const nextValue = session.typed + event.key;
        if (inputRef.current) inputRef.current.value = nextValue;
        focusInput();
        acceptInput(nextValue);
      }
    }

    document.addEventListener("keydown", handleGlobalKeyDown);
    return () => document.removeEventListener("keydown", handleGlobalKeyDown);
  }, [acceptInput, focusInput, onRestart, session]);

  const stats = session.stats(clockNow);
  const remainingMs = session.remainingMs(clockNow);
  const urgent = phase === "active" && mode === "time" && remainingMs <= URGENT_MS;
  const timerValue =
    mode === "words" ? `${countWords(typed)}/${count}` : formatClock(remainingMs);

  const status =
    phase === "active"
      ? "keep going"
      : focused
        ? "start typing to begin"
        : "click here or press any key to focus";

  return (
    <div
      className={`flex w-full flex-1 flex-col ${
        phase === "complete" ? "justify-center" : "test-stage"
      }`}
    >
      {phase === "complete" ? (
        <Results
          wpm={Math.round(stats.wpm)}
          accuracy={Math.round(stats.accuracy)}
          duration={formatElapsed(session.elapsedMs(clockNow))}
          mode={mode}
          count={count}
          onRestart={onRestart}
        />
      ) : (
        <>
          <StatsBar
            wpm={Math.round(stats.wpm)}
            accuracy={Math.round(stats.accuracy)}
            timer={timerValue}
            timerLabel={mode === "words" ? "words" : "time"}
            urgent={urgent}
          />

          <div
            className="relative mt-7 w-full cursor-text touch-manipulation"
            onPointerDown={focusInput}
          >
            <Passage passage={passage} typed={typed} />
            <textarea
              ref={inputRef}
              className="passage-input"
              aria-label="Type the passage shown above"
              autoComplete="off"
              autoCapitalize="off"
              autoCorrect="off"
              spellCheck="false"
              enterKeyHint="done"
              rows={1}
              value={typed}
              onChange={(event) => acceptInput(event.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
            />
          </div>

          <div className="mt-7 flex items-center justify-center gap-2" aria-live="polite">
            <span
              className={`size-[5px] rounded-full transition-colors duration-300 ${
                phase === "active" ? "bg-[var(--accent)]" : "bg-[var(--faint)]"
              }`}
              aria-hidden="true"
            />
            <span className="text-[11px] text-[var(--muted)]">{status}</span>
          </div>
        </>
      )}
    </div>
  );
}
