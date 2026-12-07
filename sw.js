// Service worker : garde l'application disponible sans connexion.
// La page est rechargee depuis le reseau quand il y en a un, donc les mises a jour arrivent seules.
var VERSION = "carnet-cheveux-v3";
var FILES = [
  "./", "index.html", "manifest.webmanifest",
  "icon-192.png", "icon-512.png", "icon-maskable-512.png", "apple-touch-icon.png", "favicon-32.png",
  "fraunces-latin-soft-normal.woff2", "nunito-latin-wght-normal.woff2"
];
self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) { return k !== VERSION; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.origin !== self.location.origin) return;
  var isPage = req.mode === "navigate" || /\/(index\.html)?$/.test(url.pathname) || /sw\.js$/.test(url.pathname);
  e.respondWith(caches.open(VERSION).then(function (cache) {
    if (isPage) {
      return fetch(req, { cache: "no-cache" }).then(function (res) {
        if (res && res.ok) cache.put(req, res.clone());
        return res;
      }).catch(function () { return cache.match(req, { ignoreSearch: true }).then(function (h) { return h || cache.match("index.html"); }); });
    }
    return cache.match(req, { ignoreSearch: true }).then(function (hit) {
      return hit || fetch(req).then(function (res) { if (res && res.ok) cache.put(req, res.clone()); return res; });
    });
  }));
});
