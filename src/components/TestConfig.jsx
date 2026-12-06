import Segmented from "./Segmented.jsx";
import Toggle from "./Toggle.jsx";
import { ClockIcon, WordIcon } from "./Icons.jsx";
import { TEST_DURATIONS, TEST_WORD_COUNTS } from "../engine.js";

function Divider() {
  return (
    <span
      className="hidden h-5 w-px shrink-0 bg-[var(--line)] sm:block"
      aria-hidden="true"
    />
  );
}

/**
 * Test configuration toolbar.
 *
 * Mode, length and text options live in one compact row. The active choice
 * is carried by the accent colour and the segmented pill, never by a large
 * container.
 */
export default function TestConfig({
  mode,
  count,
  options,
  onModeChange,
  onCountChange,
  onOptionToggle
}) {
  const counts = mode === "words" ? TEST_WORD_COUNTS : TEST_DURATIONS;

  return (
    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5">
      <Segmented
        label="Test mode"
        value={mode}
        onChange={onModeChange}
        options={[
          { value: "time", label: "time", icon: <ClockIcon width={13} height={13} /> },
          { value: "words", label: "words", icon: <WordIcon width={13} height={13} /> }
        ]}
      />

      <Divider />

      <Segmented
        label={mode === "words" ? "Word count" : "Test duration"}
        value={count}
        onChange={onCountChange}
        options={counts.map((value) => ({
          value,
          label: String(value),
          title: mode === "words" ? `${value} words` : `${value} seconds`
        }))}
      />

      <Divider />

      <div className="flex items-center gap-1">
        <Toggle
          label="punctuation"
          title="Include punctuation"
          pressed={options.punctuation}
          onChange={() => onOptionToggle("punctuation")}
        />
        <Toggle
          label="numbers"
          title="Include numbers"
          pressed={options.numbers}
          onChange={() => onOptionToggle("numbers")}
        />
      </div>
    </div>
  );
}
