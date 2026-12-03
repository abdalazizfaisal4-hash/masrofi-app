// يعرض النسخة المحفوظة فورًا كي يعمل التطبيق دون إنترنت، ويحدّثها في الخلفية للتشغيل التالي.
// لا يلمس بيانات المصروفات: هي في localStorage على الجهاز، ولا تمر من هنا.
var CACHE = 'masrofi-a47f5c13f7';
var FILES = ['./', './index.html', './manifest.webmanifest', './icon-180.png', './icon-192.png', './icon-512.png'];

self.addEventListener('install', function (event) {
  event.waitUntil(caches.open(CACHE).then(function (cache) {
    return cache.addAll(FILES);
  }).then(function () {
    return self.skipWaiting();
  }));
});

self.addEventListener('activate', function (event) {
  event.waitUntil(caches.keys().then(function (names) {
    return Promise.all(names.filter(function (name) {
      return name !== CACHE;
    }).map(function (name) {
      return caches.delete(name);
    }));
  }).then(function () {
    return self.clients.claim();
  }));
});

self.addEventListener('fetch', function (event) {
  var request = event.request;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  var key = request.mode === 'navigate' ? './index.html' : request;
  event.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(key, { ignoreSearch: true }).then(function (hit) {
      var network = fetch(request).then(function (response) {
        if (response.ok && response.type === 'basic' && !response.redirected) {
          return cache.put(key, response.clone()).then(function () { return response; });
        }
        return response;
      });
      if (!hit) return network;
      event.waitUntil(network.catch(function () {}));
      return hit;
    });
  }));
});
