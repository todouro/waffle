import Menu from "./Menu.jsx";
import { THEMES } from "../themes.js";
import { CheckIcon } from "./Icons.jsx";

/**
 * Theme picker.
 *
 * The trigger carries the current palette so the active theme is always
 * visible, and the menu lists every theme with a two tone swatch.
 */
export default function ThemePicker({ theme, onChange }) {
  const current = THEMES.find((item) => item.id === theme) ?? THEMES[0];

  return (
    <Menu
      label={`Theme: ${current.label}`}
      title={`Theme: ${current.label}`}
      icon={
        <span className="menu-swatch" aria-hidden="true">
          <span style={{ backgroundColor: current.swatch[0] }} />
          <span style={{ backgroundColor: current.swatch[1] }} />
        </span>
      }
      triggerClassName="button button-icon"
      panelClassName="w-[236px]"
    >
      {({ close }) => (
        <div className="flex flex-col gap-0.5">
          {THEMES.map((item) => {
            const selected = item.id === theme;
            return (
              <button
                key={item.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                className="menu-item"
                title={item.hint}
                onClick={() => {
                  onChange(item.id);
                  close();
                }}
              >
                <span className="menu-swatch" aria-hidden="true">
                  <span style={{ backgroundColor: item.swatch[0] }} />
                  <span style={{ backgroundColor: item.swatch[1] }} />
                </span>
                <span>{item.label}</span>
                {selected ? (
                  <CheckIcon className="ml-auto" width={14} height={14} />
                ) : (
                  <span className="menu-hint">{item.hint}</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </Menu>
  );
}
