/* Whyline offline cache. The twelve pages are kept at install. Anything else a
   page loads — CSS, JS, fonts, images — is kept the first time it is fetched.
   HTML is network-first, so a new build shows at once. No request leaves this
   origin. */

const CACHE = "whyline-v1";

const PAGES = [
  "index.html",
  "start.html",
  "language.html",
  "course.html",
  "topic.html",
  "placement.html",
  "start-result.html",
  "variables.html",
  "intro.html",
  "lesson.html",
  "practice.html",
  "dashboard.html"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      /* One page at a time, so one slow or missing file cannot stop the rest. */
      .then((cache) => Promise.all(PAGES.map((page) => cache.add(page).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((names) => Promise.all(names.filter((name) => name !== CACHE).map((name) => caches.delete(name))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE).then((cache) => cache.put(request, copy));
          return response;
        })
        /* A cached page answers any query string: ?concept=… and ?lang=…
           stay in the address bar and the page reads them itself. */
        .catch(() => caches.match(request, { ignoreSearch: true }).then((hit) => hit || caches.match("index.html")))
    );
    return;
  }

  event.respondWith(
    caches.match(request).then((hit) => {
      const fresh = fetch(request)
        .then((response) => {
          if (response.ok) caches.open(CACHE).then((cache) => cache.put(request, response.clone()));
          return response;
        })
        .catch(() => hit);
      return hit || fresh;
    })
  );
});
