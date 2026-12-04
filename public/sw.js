"use strict";

var CACHE = "stem-lab-course-v2";

self.addEventListener("install", function (event) {
    event.waitUntil(self.skipWaiting());
});

self.addEventListener("activate", function (event) {
    event.waitUntil(caches.keys().then(function (keys) {
        return Promise.all(keys.filter(function (key) {
            return key !== CACHE;
        }).map(function (key) {
            return caches.delete(key);
        }));
    }).then(function () {
        return self.clients.claim();
    }));
});

self.addEventListener("fetch", function (event) {
    if (event.request.method !== "GET") {
        return;
    }
    var url = new URL(event.request.url);
    if (url.origin !== self.location.origin || url.pathname.indexOf("/api/") === 0) {
        return;
    }
    event.respondWith(
        fetch(event.request).then(function (response) {
            if (response && response.ok && response.type === "basic") {
                var copy = response.clone();
                caches.open(CACHE).then(function (cache) {
                    cache.put(event.request, copy);
                });
            }
            return response;
        }).catch(function () {
            return caches.match(event.request);
        })
    );
});
