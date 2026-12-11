/* Whyline offline cache. The prototype is static, so after one visit every
   page and asset it uses can be kept on the device.
   HTML is network-first, so a new build shows at once. Assets are served from
   the cache and refreshed in the background, so a changed ?v= arrives on the
   next visit. No request leaves this origin. */

const CACHE = "whyline-v1";

const CORE = [
  "./",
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
  "dashboard.html",
  "assets/tokens.css",
  "assets/app.css?v=14",
  "assets/curriculum.js?v=20",
  "assets/topics.js",
  "assets/language-intros.js",
  "assets/visuals.js?v=2",
  "assets/app.js?v=45",
  "assets/favicon.svg",
  "site.webmanifest",
  "assets/icons/favicon-32.png",
  "assets/apple-touch-icon.png"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => Promise.all(CORE.map((url) =>
        fetch(url).then((response) => response.ok ? cache.put(url, response) : null).catch(() => null)
      )))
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
        .catch(() => caches.match(request).then((hit) => hit || caches.match("index.html")))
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
