/**
 * Theme registry.
 *
 * Every theme is a plain data entry so new themes can be added without
 * touching a single component. The palette itself lives in `themes.css`
 * and is applied through `data-theme` on the document root.
 */

export const THEME_STORAGE_KEY = "waffle-theme";

export const DEFAULT_THEME = "classic";

export const THEMES = [
  {
    id: "classic",
    label: "Classic",
    hint: "Charcoal and warm yellow",
    scheme: "dark",
    swatch: ["#1b1d20", "#e5b93f"]
  },
  {
    id: "sky",
    label: "Sky",
    hint: "Animated ASCII atmosphere",
    scheme: "dark",
    swatch: ["#0c1a2b", "#79c8f7"]
  },
  {
    id: "ocean",
    label: "Ocean",
    hint: "Deep blue and cyan",
    scheme: "dark",
    swatch: ["#07202b", "#5fd6cd"]
  },
  {
    id: "cloud",
    label: "Cloud",
    hint: "Soft steel blue",
    scheme: "dark",
    swatch: ["#131a24", "#a8d5f4"]
  },
  {
    id: "forest",
    label: "Forest",
    hint: "Deep green and moss",
    scheme: "dark",
    swatch: ["#111a15", "#a8d189"]
  },
  {
    id: "rose",
    label: "Rose",
    hint: "Burgundy and soft pink",
    scheme: "dark",
    swatch: ["#1e1519", "#eba6c1"]
  },
  {
    id: "paper",
    label: "Paper",
    hint: "Warm cream and clay",
    scheme: "light",
    swatch: ["#f3f0e8", "#b06a1f"]
  }
];

export const THEME_IDS = THEMES.map((theme) => theme.id);

export function isThemeId(value) {
  return typeof value === "string" && THEME_IDS.includes(value);
}

/** Reads the persisted theme, falling back to the default when unavailable. */
export function readStoredTheme() {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(saved) ? saved : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

/** Persists the theme. The theme still works when storage is unavailable. */
export function storeTheme(theme) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Private browsing modes can refuse writes; the theme still applies.
  }
}
