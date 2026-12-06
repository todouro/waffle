export const TEST_DURATIONS = Object.freeze([15, 30, 60]);
export const TEST_WORD_COUNTS = Object.freeze([10, 25, 50, 100]);

const adjectives = [
  "bright", "calm", "careful", "curious", "distant", "gentle", "golden",
  "hidden", "honest", "little", "quiet", "simple", "steady", "useful",
  "warm", "young", "patient", "clever", "natural", "silent"
];

const nouns = [
  "answer", "bridge", "chance", "corner", "garden", "idea", "journey",
  "letter", "moment", "morning", "path", "picture", "river", "signal",
  "story", "window", "world", "rhythm", "pattern", "memory"
];

const verbs = [
  "arrives", "begins", "changes", "continues", "drifts", "follows",
  "grows", "moves", "opens", "remains", "returns", "travels", "waits",
  "works", "shines", "settles"
];

const baseVerbs = [
  "begin", "build", "create", "discover", "follow", "learn", "notice",
  "practice", "remember", "solve", "understand", "write", "explore"
];

const templates = [
  function (random) {
    return "The " + pick(adjectives, random) + " " + pick(nouns, random) + " " + pick(verbs, random) +
      ", and the " + pick(adjectives, random) + " " + pick(nouns, random) +
      " waits beside the " + pick(nouns, random);
  },
  function (random) {
    return "A " + pick(nouns, random) + " can " + pick(baseVerbs, random) + " when the " +
      pick(adjectives, random) + " " + pick(nouns, random) + " " + pick(verbs, random) +
      ", but only with patience";
  },
  function (random) {
    return "Every " + pick(nouns, random) + " gives us a chance to " + pick(baseVerbs, random) +
      " and to " + pick(baseVerbs, random) + ", carefully";
  },
  function (random) {
    return "Small steps often lead to a " + pick(adjectives, random) + " " +
      pick(nouns, random) + " that " + pick(verbs, random) + " beyond the familiar path";
  },
  function (random) {
    return "We can " + pick(baseVerbs, random) + " more when a " + pick(adjectives, random) +
      " idea meets a little patience, and a clear hour";
  },
  function (random) {
    return "The best way to " + pick(baseVerbs, random) + " is to stay " +
      pick(adjectives, random) + ", keep moving, and trust the rhythm";
  }
];

function pick(values, random = Math.random) {
  return values[Math.floor(random() * values.length)];
}

/**
 * Creates a fresh passage from short, readable sentence patterns.
 * Accepting an RNG makes passage generation straightforward to test.
 */
export function generatePassage(random = Math.random) {
  const sentenceCount = 7;
  const sentences = [];

  for (let index = 0; index < sentenceCount; index += 1) {
    const sentence = pick(templates, random)(random);
    sentences.push(sentence.charAt(0).toUpperCase() + sentence.slice(1) + ".");
  }

  return sentences.join(" ");
}

/**
 * WPM uses correctly typed characters / 5 / elapsed minutes.
 * Accuracy compares correct characters with all characters entered.
 */
export function calculateStats(typed, passage, elapsedMs) {
  let correctChars = 0;

  for (let index = 0; index < typed.length; index += 1) {
    if (typed[index] === passage[index]) {
      correctChars += 1;
    }
  }

  const elapsed = Math.max(0, Number(elapsedMs) || 0);
  const elapsedMinutes = elapsed / 60000;

  return {
    correctChars,
    typedChars: typed.length,
    accuracy: typed.length === 0 ? 100 : (correctChars / typed.length) * 100,
    wpm: elapsedMinutes > 0 ? (correctChars / 5) / elapsedMinutes : 0
  };
}

export function formatClock(milliseconds) {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;

  return String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
}

export function formatElapsed(milliseconds) {
  return (Math.max(0, milliseconds) / 1000).toFixed(1) + "s";
}
