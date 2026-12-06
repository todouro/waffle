import { TEST_DURATIONS, TEST_WORD_COUNTS, calculateStats } from "./engine.js";

/**
 * Owns the timing and scoring state for one typing attempt.
 * The clock is injected through method arguments so timing edge cases are testable.
 */
export class TypingSession {
  constructor(duration, passage, mode = "time") {
    this.reset(duration, passage, mode);
  }

  reset(duration, passage, mode = "time") {
    this.mode = mode === "words" ? "words" : "time";
    const validCounts = this.mode === "words" ? TEST_WORD_COUNTS : TEST_DURATIONS;
    const defaultCount = this.mode === "words" ? 25 : 15;
    this.duration = validCounts.includes(duration) ? duration : defaultCount;
    this.passage = String(passage || "");
    this.typed = "";
    this.phase = "ready";
    this.startedAt = null;
    this.endedAt = null;
  }

  setTyped(value, now) {
    if (this.phase === "complete") return false;

    if (
      this.mode === "time" &&
      this.phase === "active" &&
      now - this.startedAt >= this.duration * 1000
    ) {
      this.finish(this.startedAt + this.duration * 1000);
      return false;
    }

    const nextTyped = String(value).slice(0, this.passage.length);

    if (this.phase === "ready" && nextTyped.length > 0) {
      this.phase = "active";
      this.startedAt = now;
    }

    this.typed = nextTyped;

    if (this.typed.length === this.passage.length && this.passage.length > 0) {
      this.finish(now);
    }

    return true;
  }

  tick(now) {
    if (
      this.mode === "time" &&
      this.phase === "active" &&
      now - this.startedAt >= this.duration * 1000
    ) {
      this.finish(this.startedAt + this.duration * 1000);
      return true;
    }

    return false;
  }

  finish(now) {
    if (this.phase === "complete") return;

    this.phase = "complete";
    this.endedAt = now;
  }

  elapsedMs(now) {
    if (this.startedAt === null) return 0;

    const endpoint = this.phase === "complete" ? this.endedAt : now;
    return Math.max(0, endpoint - this.startedAt);
  }

  remainingMs(now) {
    if (this.mode === "words") return 0;
    if (this.phase === "ready") return this.duration * 1000;
    if (this.phase === "complete") return 0;

    return Math.max(0, this.duration * 1000 - this.elapsedMs(now));
  }

  stats(now) {
    return calculateStats(this.typed, this.passage, this.elapsedMs(now));
  }
}
