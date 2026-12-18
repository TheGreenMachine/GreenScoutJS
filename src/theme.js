export function applyThemeStylesheet(themeName) {
  document.getElementById("dynamic-theme")?.remove();

  const link = document.createElement("link");
  link.id = "dynamic-theme";
  link.rel = "stylesheet";
  link.href = `${import.meta.env.BASE_URL}themes/${themeName}.css`;
  document.head.appendChild(link);
}

export function applyTheme(themeName) {
  const animated = themeName === "Rainbow" ? "1" : "0";
  document.documentElement.dataset.theme = themeName;
  document.documentElement.dataset.animated = animated;
  localStorage.setItem("app-theme", themeName);
  localStorage.setItem("app-theme-animated", animated);
  applyThemeStylesheet(themeName);
}

export function applySavedTheme() {
  const saved = localStorage.getItem("app-theme") ?? "Green";
  applyTheme(saved);
  return saved;
}
