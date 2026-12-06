import { useCallback, useEffect, useRef, useState } from "react";

const CLOSE_DELAY = 130;

/**
 * Menu.
 *
 * A small anchored panel with the usual keyboard contract: Escape closes and
 * returns focus to the trigger, arrow keys walk the items, and clicking
 * outside dismisses it. The panel animates in and out with CSS only.
 */
export default function Menu({
  label,
  icon,
  title,
  align = "end",
  children,
  triggerClassName = "button button-ghost",
  panelClassName = "",
  onOpenChange
}) {
  const [phase, setPhase] = useState("closed");
  const rootRef = useRef(null);
  const triggerRef = useRef(null);
  const panelRef = useRef(null);
  const timerRef = useRef(0);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = 0;
    }
  }, []);

  const close = useCallback(
    (restoreFocus = false) => {
      clearTimer();
      setPhase("closing");
      timerRef.current = window.setTimeout(() => {
        setPhase("closed");
        timerRef.current = 0;
      }, CLOSE_DELAY);
      onOpenChange?.(false);
      if (restoreFocus) triggerRef.current?.focus();
    },
    [clearTimer, onOpenChange]
  );

  const show = useCallback(
    (focusFirst = false) => {
      clearTimer();
      setPhase("open");
      onOpenChange?.(true);
      if (focusFirst) {
        window.requestAnimationFrame(() => {
          panelRef.current?.querySelector("[role^='menuitem']")?.focus();
        });
      }
    },
    [clearTimer, onOpenChange]
  );

  useEffect(() => clearTimer, [clearTimer]);

  useEffect(() => {
    if (phase !== "open") return undefined;

    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) close(false);
    }

    function handleFocusOut(event) {
      if (rootRef.current && !rootRef.current.contains(event.relatedTarget)) close(false);
    }

    document.addEventListener("pointerdown", handlePointerDown, true);
    document.addEventListener("focusout", handleFocusOut);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown, true);
      document.removeEventListener("focusout", handleFocusOut);
    };
  }, [phase, close]);

  function handlePanelKeyDown(event) {
    const items = Array.from(panelRef.current?.querySelectorAll("[role^='menuitem']") ?? []);
    if (items.length === 0) return;
    const index = items.indexOf(document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1 + items.length) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      close(true);
    } else if (event.key === "Tab") {
      close(false);
    }
  }

  function handleTriggerKeyDown(event) {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      show(true);
    } else if (event.key === "Escape" && phase === "open") {
      event.preventDefault();
      close(true);
    }
  }

  const isOpen = phase === "open";

  return (
    <div className="relative" ref={rootRef}>
      <button
        type="button"
        ref={triggerRef}
        className={triggerClassName}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-label={label}
        title={title ?? label}
        onClick={() => (isOpen ? close(false) : show(true))}
        onKeyDown={handleTriggerKeyDown}
      >
        {icon}
      </button>
      {phase !== "closed" && (
        <div
          ref={panelRef}
          role="menu"
          aria-label={label}
          data-state={isOpen ? "open" : "closed"}
          className={`menu ${panelClassName}`}
          style={align === "end" ? { right: 0 } : { left: 0 }}
          onKeyDown={handlePanelKeyDown}
        >
          {children({ close: () => close(false) })}
        </div>
      )}
    </div>
  );
}
