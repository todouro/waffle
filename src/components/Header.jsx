import ThemePicker from "./ThemePicker.jsx";
import { RestartIcon, SettingsIcon } from "./Icons.jsx";

/**
 * Application header: branding on the left, appearance and test controls on
 * the right.
 */
export default function Header({
  theme,
  onThemeChange,
  onRestart,
  settingsOpen,
  onToggleSettings
}) {
  return (
    <header className="app-header">
      <div className="brand">
        waffle
        <span className="brand-dot">.</span>
      </div>

      <div className="flex items-center gap-1.5">
        <ThemePicker theme={theme} onChange={onThemeChange} />
        <button
          type="button"
          className="button button-icon"
          aria-pressed={settingsOpen}
          aria-label={settingsOpen ? "Hide test settings" : "Show test settings"}
          title="Test settings"
          onClick={onToggleSettings}
        >
          <SettingsIcon />
        </button>
        <button
          type="button"
          className="button button-icon"
          aria-label="Restart test"
          title="Restart test (Ctrl + Enter)"
          onClick={onRestart}
        >
          <RestartIcon />
        </button>
      </div>
    </header>
  );
}
