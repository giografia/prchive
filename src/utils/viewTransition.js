import { flushSync } from "react-dom";
import { reducedMotion } from "./motion";

const SECTIONS = ["split", "log", "progress", "subscription", "account"];
const sectionOf = (path) =>
  SECTIONS.indexOf(path.split(/[/?]/).filter(Boolean)[0] ?? "split");

// The CSS reads <html data-nav> to decide what moves:
//   page   the whole page slides, in the direction of the menu
//   day    the days of the week morph into the opened day or the editor
//   theme  the new theme opens as a circle from the button
export function markNavigation(from, to) {
  const a = sectionOf(from);
  const b = sectionOf(to);
  const root = document.documentElement;
  root.dataset.nav = a === b ? "day" : "page";
  root.style.setProperty("--nav-dir", b < a ? -1 : 1);
}

// Same thing for changes that are not navigation
export function transition(kind, update) {
  if (!document.startViewTransition || reducedMotion()) {
    update();
    return;
  }
  document.documentElement.dataset.nav = kind;
  document.startViewTransition(() => flushSync(update));
}
