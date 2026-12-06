import { useEffect, useState } from "react";
import { RestartIcon } from "./Icons.jsx";

/**
 * Counts a number up when it appears.
 *
 * Inspired by the React Bits count-up component, written with a single
 * animation frame loop and skipped entirely for reduced motion.
 */
function useCountUp(target, duration = 720) {
  const [value, setValue] = useState(0);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setValue(target);
      return undefined;
    }

    let frame = 0;
    const startedAt = performance.now();

    const step = (now) => {
      const progress = Math.min(1, (now - startedAt) / duration);
      const eased = 1 - (1 - progress) ** 3;
      setValue(Math.round(target * eased));
      if (progress < 1) frame = window.requestAnimationFrame(step);
    };

    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [target, duration]);

  return value;
}

/**
 * Results screen.
 *
 * Deliberately small: the final speed, the accuracy, how long the test ran
 * and a way straight back into another test.
 */
export default function Results({ wpm, accuracy, duration, mode, count, onRestart }) {
  const animatedWpm = useCountUp(wpm);

  return (
    <section className="w-full" aria-labelledby="results-title">
      <div className="rise">
        <span className="stat-label">test complete</span>
        <h1
          id="results-title"
          className="mt-1.5 text-[34px] font-semibold leading-[1.1] tracking-[-0.05em] text-[var(--ink)] sm:text-[42px]"
        >
          your result<span className="text-[var(--accent)]">.</span>
        </h1>
      </div>

      <div
        className="rise mt-6 flex items-end gap-3"
        style={{ animationDelay: "70ms" }}
      >
        <output className="result-figure text-[68px] sm:text-[92px]">{animatedWpm}</output>
        <span className="pb-2 text-[13px] text-[var(--muted)]">wpm</span>
      </div>

      <div
        className="rise mt-7 flex gap-12 border-t border-[var(--line)] pt-5 sm:gap-20"
        style={{ animationDelay: "140ms" }}
      >
        <div className="flex flex-col gap-1.5">
          <span className="stat-label">accuracy</span>
          <output className="text-[19px] tabular-nums text-[var(--ink)]">{accuracy}%</output>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="stat-label">{mode === "words" ? "words" : "test length"}</span>
          <output className="text-[19px] tabular-nums text-[var(--ink)]">
            {mode === "words" ? count : duration}
          </output>
        </div>
      </div>

      <div className="rise mt-8" style={{ animationDelay: "210ms" }}>
        <button type="button" className="button button-primary h-10 px-4" onClick={onRestart}>
          try again
          <RestartIcon width={14} height={14} />
        </button>
      </div>
    </section>
  );
}
