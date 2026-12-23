// Gyms have bad reception, so the app keeps a copy of itself (public/sw.js).
export function registerOffline() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;
  window.addEventListener("load", async () => {
    try {
      await navigator.serviceWorker.register("/sw.js");
      const { active } = await navigator.serviceWorker.ready;
      await document.fonts.ready;
      // files loaded before the worker started have to be handed over
      const files = performance
        .getEntriesByType("resource")
        .map((entry) => entry.name)
        .filter((url) => url.startsWith(`${location.origin}/assets/`));
      active.postMessage({ type: "keep", files });
    } catch {
      // the app works the same online
    }
  });
}
