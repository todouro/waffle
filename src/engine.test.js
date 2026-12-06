import test from "node:test";
import assert from "node:assert/strict";
import {
  calculateStats,
  formatClock,
  formatElapsed,
  generatePassage
} from "./engine.js";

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