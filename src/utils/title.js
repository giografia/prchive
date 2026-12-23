import { useEffect } from "react";

let page = "PRchive";
let prefix = "";

function render() {
  document.title = prefix ? `${prefix} - ${page}` : page;
}

// Used by the rest timer to show the countdown in the browser tab.
export function setTitlePrefix(next) {
  prefix = next;
  render();
}

export function usePageTitle(title) {
  useEffect(() => {
    page = title ? `${title} - PRchive` : "PRchive";
    render();
  }, [title]);
}
