export type Theme = "light" | "dark";

/**
 * FOUC-blocking theme bootstrap, inlined by the root layout before hydration.
 * `ThemeToggle` resolves the mode through `useColorMode` and applies the DOM
 * attributes via `applyTheme` below. Stored values are `"light"`, `"dark"`, or
 * `"system"` (any other value falls back to the OS preference).
 * A plain string constant so it can ship inside `dangerouslySetInnerHTML`.
 */
export const THEME_INIT_SCRIPT = `
(function() {
  try {
    // shinui-dogfood: allow pre-hydration inline theme script runs before React mounts
    var stored = localStorage.getItem("shinui-theme");
    // shinui-dogfood: allow pre-hydration inline theme script runs before React mounts
    var theme = (stored === "dark" || stored === "light") ? stored : (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    document.documentElement.dataset.theme = theme;
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  } catch (e) {}
})();
`;

export function applyTheme(theme: Theme): void {
  document.documentElement.dataset.theme = theme;
  document.documentElement.classList.toggle("dark", theme === "dark");
}
