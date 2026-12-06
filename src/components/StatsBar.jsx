/**
 * Live statistics.
 *
 * Numbers use tabular figures so the row never shifts while a test runs.
 */
function Stat({ label, value, accent = false, urgent = false, className = "" }) {
  return (
    <div className={`stat ${className}`}>
      <span className="stat-label">{label}</span>
      <output
        className={`stat-value ${accent ? "is-accent" : ""} ${urgent ? "is-urgent" : ""}`}
        aria-live="off"
      >
        {value}
      </output>
    </div>
  );
}

export default function StatsBar({ wpm, accuracy, timer, timerLabel, urgent }) {
  return (
    <div className="flex w-full items-baseline gap-7 sm:gap-10">
      <Stat label="wpm" value={wpm} accent />
      <Stat label="accuracy" value={`${accuracy}%`} />
      <Stat label={timerLabel} value={timer} urgent={urgent} className="ml-auto" />
    </div>
  );
}
