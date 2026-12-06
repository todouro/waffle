import test from "node:test";
import assert from "node:assert/strict";
import { countWords, makePassage, splitPassage } from "./passage.js";

test("splitting a passage keeps every character and its order", () => {
  const passage = "the quick brown fox\njumps over  the lazy dog";
  const chunks = splitPassage(passage);

  assert.ok(chunks.length > 1);
  assert.equal(
    chunks.map((chunk) => chunk.text).join(""),
    passage
  );
});

test("chunks record the offset they start at", () => {
  const passage = "one two three";
  const chunks = splitPassage(passage);

  for (const chunk of chunks) {
    assert.equal(passage.slice(chunk.start, chunk.start + chunk.text.length), chunk.text);
  }
});

test("word counts ignore repeated and surrounding whitespace", () => {
  assert.equal(countWords(""), 0);
  assert.equal(countWords("  one   two  "), 2);
});

test("a word passage is trimmed to the requested word count", () => {
  const passage = makePassage(10, "words", { punctuation: false, numbers: false });
  assert.equal(countWords(passage), 10);
});

test("a timed passage keeps its sentences", () => {
  const passage = makePassage(15, "time", { punctuation: true, numbers: false });
  assert.ok(passage.length > 100);
  assert.ok(passage.endsWith("."));
});

test("turning punctuation off removes punctuation marks", () => {
  const passage = makePassage(15, "time", { punctuation: false, numbers: false });
  assert.equal(/[.,!?;:'"]/.test(passage), false);
});

test("turning numbers on adds a numeric token", () => {
  const passage = makePassage(15, "time", { punctuation: true, numbers: true });
  assert.match(passage, /\b\d{3}\b/);
});
