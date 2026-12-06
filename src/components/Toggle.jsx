/**
 * Toggle.
 *
 * A switch for settings that take effect immediately. The pressed state is
 * carried by `aria-pressed` so the control stays accessible.
 */
export default function Toggle({ label, pressed, onChange, title }) {
  return (
    <button
      type="button"
      className="toggle"
      aria-pressed={pressed}
      title={title ?? label}
      onClick={() => onChange(!pressed)}
    >
      <span className="toggle-track" aria-hidden="true">
        <span className="toggle-thumb" />
      </span>
      <span>{label}</span>
    </button>
  );
}
