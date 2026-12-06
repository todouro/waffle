import { memo, useMemo } from "react";
import { splitPassage } from "../passage.js";

/**
 * A single chunk of the passage.
 *
 * The chunk is memoised, so a keystroke only re-renders the words that
 * actually changed instead of the whole passage.
 */
const Chunk = memo(function Chunk({ text, typed, active }) {
  const characters = Array.from(text);

  return (
    <>
      {characters.map((character, index) => {
        let state = "";
        if (index < typed.length) {
          state = typed[index] === character ? "is-correct" : "is-wrong";
        } else if (active && index === typed.length) {
          state = "is-current";
        }
        return (
          <span className={`char ${state}`} key={index}>
            {character}
          </span>
        );
      })}
    </>
  );
});

/**
 * The passage itself.
 *
 * Characters are rendered in order with no extra containers, which keeps the
 * reading rhythm natural and the line wrapping stable.
 */
export default function Passage({ passage, typed }) {
  const chunks = useMemo(() => splitPassage(passage), [passage]);

  return (
    <p className="passage">
      {chunks.map((chunk) => (
        <Chunk
          key={chunk.start}
          text={chunk.text}
          typed={typed.slice(chunk.start, chunk.start + chunk.text.length)}
          active={typed.length >= chunk.start && typed.length < chunk.start + chunk.text.length}
        />
      ))}
    </p>
  );
}
