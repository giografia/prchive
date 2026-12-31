import { useState } from "react";
import { KEYS, saveString } from "../storage.js";
import { transition } from "../utils/viewTransition";
import Icon from "./Icon";

export default function ThemeToggle() {
  const [theme, setTheme] = useState(
    () => document.documentElement.dataset.theme || "dark",
  );
  const next = theme === "dark" ? "light" : "dark";

  function toggle(e) {
    const box = e.currentTarget.getBoundingClientRect();
    const root = document.documentElement;
    root.style.setProperty("--from-x", `${box.left + 24}px`);
    root.style.setProperty("--from-y", `${box.top + box.height / 2}px`);
    transition("theme", () => {
      root.dataset.theme = next;
      setTheme(next);
    });
    saveString(KEYS.theme, next);
  }
  return (
    <button
      type="button"
      className="theme-toggle"
      onClick={toggle}
      aria-label={`Switch to ${next} mode`}
    >
      <Icon name={next === "light" ? "sun" : "moon"} />
      <span className="theme-toggle__text">
        {next === "light" ? "Light mode" : "Dark mode"}
      </span>
    </button>
  );
}
