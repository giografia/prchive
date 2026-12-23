// Pages come from the network first, so a new version shows up right away, and
// from the copy when there's no connection. Files in /assets have a hash in
// their name and never change, so the copy is always right.
const CACHE = "prchive-1";
const PAGE = "/index.html";
// Hosts add "Vary: Origin", which would make the copy of a script miss.
const MATCH = { ignoreVary: true };

// The host answers unknown addresses with the page itself. Don't keep that in
// place of a script or font.
const isFile = (response) =>
  response.ok &&
  !(response.headers.get("content-type") ?? "").includes("text/html");

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.add(PAGE))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

async function keep(files) {
  const cache = await caches.open(CACHE);
  await Promise.all(
    files.map(async (url) => {
      if (await cache.match(url, MATCH)) return;
      const response = await fetch(url);
      if (isFile(response)) await cache.put(url, response);
    }),
  );
  // drop scripts and styles from older versions (fonts load when needed, so
  // one missing from the list can still be in use)
  const wanted = new Set(files);
  for (const request of await cache.keys()) {
    const isCode = /^\/assets\/.+\.(js|css)$/.test(
      new URL(request.url).pathname,
    );
    if (isCode && !wanted.has(request.url)) await cache.delete(request, MATCH);
  }
}

self.addEventListener("message", (event) => {
  if (event.data?.type === "keep") event.waitUntil(keep(event.data.files));
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone();
            event.waitUntil(caches.open(CACHE).then((c) => c.put(PAGE, copy)));
          }
          return response;
        })
        .catch(() => caches.match(PAGE, MATCH)),
    );
    return;
  }

  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request, MATCH).then(
        (hit) =>
          hit ??
          fetch(request).then((response) => {
            if (isFile(response)) {
              const copy = response.clone();
              event.waitUntil(
                caches.open(CACHE).then((c) => c.put(request, copy)),
              );
            }
            return response;
          }),
      ),
    );
  }
});
