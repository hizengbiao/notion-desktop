export type ThemeMode = "light" | "dark";

export function applyTheme(theme: ThemeMode) {
  document.documentElement.dataset.theme = theme;
  localStorage.setItem("notion-local.theme", theme);
}

export function readTheme(): ThemeMode {
  return (localStorage.getItem("notion-local.theme") as ThemeMode | null) ?? "light";
}
