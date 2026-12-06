import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateStats,
  formatClock,
  formatElapsed,
  generatePassage
} from "./engine.js";
import { TypingSession } from "./session.js";

test("WPM counts five correctly typed characters as one word", () => {
  const stats = calculateStats("hello", "hello", 60000);
  assert.equal(stats.correctChars, 5);
  assert.equal(stats.wpm, 1);
  assert.equal(stats.accuracy, 100);
});

test("WPM is based on correctly typed characters, not all input", () => {
  const stats = calculateStats("hallo", "hello", 30000);
  assert.equal(stats.correctChars, 4);
  assert.equal(stats.wpm, 1.6);
  assert.equal(stats.accuracy, 80);
});

test("accuracy is 100 percent before typing and handles mistakes", () => {
  assert.equal(calculateStats("", "hello", 0).accuracy, 100);
  assert.equal(calculateStats("abcx", "abcd", 1000).accuracy, 75);
});

test("elapsed time at zero does not produce an infinite WPM", () => {
  const stats = calculateStats("hello", "hello", 0);
  assert.equal(stats.wpm, 0);
});

test("clock formatting uses a countdown-friendly mm:ss format", () => {
  assert.equal(formatClock(15000), "00:15");
  assert.equal(formatClock(1000), "00:01");
  assert.equal(formatClock(0), "00:00");
});

test("elapsed formatting keeps one decimal place", () => {
  assert.equal(formatElapsed(15250), "15.3s");
});

test("passage generation is deterministic with a supplied random source", () => {
  const passage = generatePassage(() => 0);
  assert.equal(typeof passage, "string");
  assert.ok(passage.length > 100);
  assert.ok(passage.endsWith("."));
  assert.equal(generatePassage(() => 0), passage);
});

test("the timer begins on the first character and counts down from the chosen duration", () => {
  const session = new TypingSession(30, "hello world");
  assert.equal(session.phase, "ready");
  assert.equal(session.remainingMs(5000), 30000);

  session.setTyped("h", 5000);
  assert.equal(session.phase, "active");
  assert.equal(session.remainingMs(6500), 28500);
  assert.equal(session.elapsedMs(6500), 1500);
});

test("accuracy changes with mistakes and updates when a character is corrected", () => {
  const session = new TypingSession(15, "hello");
  session.setTyped("hx", 1000);
  assert.equal(session.stats(2000).accuracy, 50);

  session.setTyped("h", 2500);
  assert.equal(session.stats(3000).accuracy, 100);
});

test("the countdown finishes at the exact duration", () => {
  const session = new TypingSession(15, "hello");
  session.setTyped("he", 1000);

  assert.equal(session.tick(15999), false);
  assert.equal(session.phase, "active");
  assert.equal(session.tick(16000), true);
  assert.equal(session.phase, "complete");
  assert.equal(session.elapsedMs(17000), 15000);
  assert.equal(session.remainingMs(17000), 0);
});

test("input arriving after the deadline is rejected", () => {
  const session = new TypingSession(15, "hello");
  session.setTyped("he", 1000);

  assert.equal(session.setTyped("hel", 16001), false);
  assert.equal(session.typed, "he");
  assert.equal(session.phase, "complete");
  assert.equal(session.elapsedMs(17000), 15000);
});

test("finishing the passage completes the test early", () => {
  const session = new TypingSession(60, "cat");
  session.setTyped("cat", 2500);

  assert.equal(session.phase, "complete");
  assert.equal(session.typed, "cat");
  assert.equal(session.elapsedMs(3000), 0);
});

test("restarting clears input and timing and can switch duration", () => {
  const session = new TypingSession(15, "hello");
  session.setTyped("hel", 1000);
  session.reset(60, "new passage");

  assert.equal(session.duration, 60);
  assert.equal(session.passage, "new passage");
  assert.equal(session.typed, "");
  assert.equal(session.phase, "ready");
  assert.equal(session.startedAt, null);
  assert.equal(session.elapsedMs(5000), 0);
  assert.equal(session.remainingMs(5000), 60000);
});