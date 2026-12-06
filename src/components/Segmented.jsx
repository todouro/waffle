import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";

/**
 * Segmented control.
 *
 * A single selection pill glides between the options. The control is a
 * radiogroup: arrow keys move between options, Home and End jump to the
 * ends, and only the selected option is a tab stop.
 */
export default function Segmented({
  label,
  value,
  options,
  onChange,
  className = "",
  optionClassName = ""
}) {
  const rootRef = useRef(null);
  const optionRefs = useRef(new Map());
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });

  const syncPill = useCallback(() => {
    const node = optionRefs.current.get(value);
    if (!node) return;
    setPill({ left: node.offsetLeft, width: node.offsetWidth, ready: true });
  }, [value]);

  useLayoutEffect(() => {
    syncPill();
  }, [syncPill, options]);

  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof ResizeObserver === "undefined") return undefined;
    const observer = new ResizeObserver(syncPill);
    observer.observe(root);
    return () => observer.disconnect();
  }, [syncPill]);

  function handleKeyDown(event) {
    const current = options.findIndex((option) => option.value === value);
    if (current < 0) return;

    let next = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      next = (current + 1) % options.length;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      next = (current - 1 + options.length) % options.length;
    } else if (event.key === "Home") {
      next = 0;
    } else if (event.key === "End") {
      next = options.length - 1;
    }

    if (next === null) return;
    event.preventDefault();
    onChange(options[next].value);
    optionRefs.current.get(options[next].value)?.focus();
  }

  return (
    <div
      className={`segmented ${className}`}
      role="radiogroup"
      aria-label={label}
      ref={rootRef}
      onKeyDown={handleKeyDown}
    >
      <span
        className="segmented-pill"
        aria-hidden="true"
        style={{
          transform: `translateX(${pill.left}px)`,
          width: `${pill.width}px`,
          opacity: pill.ready ? 1 : 0
        }}
      />
      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            title={option.title}
            className={`segmented-option ${optionClassName}`}
            ref={(node) => {
              if (node) optionRefs.current.set(option.value, node);
              else optionRefs.current.delete(option.value);
            }}
            onClick={() => onChange(option.value)}
          >
            {option.icon}
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
