import { generatePassage } from "./engine.js";

/**
 * Passage helpers.
 *
 * The typing view renders a passage as a list of chunks (a word plus the
 * whitespace that follows it). Splitting once per passage lets the view
 * memoise each chunk, so a keystroke only re-renders the words that
 * actually changed.
 */

/**
 * Builds a passage for the current configuration.
 *
 * Word tests are trimmed to the requested word count, punctuation and
 * numbers are optional, and everything else keeps the readable sentence
 * patterns from the engine.
 */
export function makePassage(count, mode, options = {}) {
  let passage = generatePassage();

  if (mode === "words") {
    while (passage.split(/\s+/).length < count) passage += " " + generatePassage();
  }

  if (!options.punctuation) {
    passage = passage
      .toLowerCase()
      .replace(/[.,!?;:'"]/g, "")
      .replace(/\s{2,}/g, " ");
  }

  if (options.numbers) {
    const words = passage.split(" ");
    words.splice(Math.min(8, words.length - 1), 0, String(Math.floor(Math.random() * 900) + 100));
    passage = words.join(" ");
  }

  return mode === "words" ? passage.split(/\s+/).slice(0, count).join(" ") : passage;
}

/**
 * Splits a passage into chunks that together reproduce it exactly.
 */
export function splitPassage(passage) {
  const text = String(passage ?? "");
  const chunks = [];
  const pattern = /\S+\s*/g;
  let cursor = 0;
  let match = pattern.exec(text);

  while (match !== null) {
    if (match.index > cursor) {
      chunks.push({ text: text.slice(cursor, match.index), start: cursor });
    }
    chunks.push({ text: match[0], start: match.index });
    cursor = match.index + match[0].length;
    match = pattern.exec(text);
  }

  if (cursor < text.length) {
    chunks.push({ text: text.slice(cursor), start: cursor });
  }

  return chunks;
}

/** Counts the words typed so far. */
export function countWords(text) {
  return String(text ?? "").trim().split(/\s+/).filter(Boolean).length;
}
