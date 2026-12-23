import { KEYS, loadString, remove, saveString } from "../storage";

// index.html applies the theme before the first paint, this handles changes.
const light = matchMedia("(prefers-color-scheme: light)");

export function getThemeChoice() {
  const saved = loadString(KEYS.theme);
  return saved === "light" || saved === "dark" ? saved : "system";
}

function apply() {
  const choice = getThemeChoice();
  const theme =
    choice === "system" ? (light.matches ? "light" : "dark") : choice;
  document.documentElement.dataset.theme = theme;
}

export function setThemeChoice(choice) {
  if (choice === "system") remove(KEYS.theme);
  else saveString(KEYS.theme, choice);
  apply();
}

light.addEventListener("change", apply);
