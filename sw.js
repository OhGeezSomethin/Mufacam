const CACHE_VER = "v1.0.2";
const CACHE = `cache-m-cam-${CACHE_VER}`;
const RUNTIME_VER = "v1.0.1";
const RUNTIME = `runtime-m-cam-${RUNTIME_VER}`;
const CACHE_FILES = [
    "./",
    "./index.html",
    "./src/master.css",
    "./src/index.js",
    "./manifest.json",
    "./images/logo32.png",
    "./images/logo92.png",
    "./images/logo192.png",
    "./images/logo512.png"
];

// Precaching resources that are always needed
self.addEventListener("install", e =>{
    e.waitUntil(
        caches.open(CACHE).then((cache) => cache.addAll(CACHE_FILES))
        .then(() => self.skipWaiting())
    );
}); 

// Clean up old caches
self.addEventListener("activate", e => {
    const currentCaches = [CACHE, RUNTIME];
    e.waitUntil(
        caches.keys().then(cacheNames => {
            return cacheNames.filter(cacheName => !currentCaches.includes(cacheName));
        }).then(cachesToDelete => {
            return Promise.all(cachesToDelete.map(cacheToDelete => {
                return caches.delete(cacheToDelete);
            }));
        }).then(() => self.clients.clain())
    );
});

// Serves responses for resources from a cache. No response provides the runtime cache from the network.
self.addEventListener("fetch", e => {
    // Skip cross requests
    if (e.request.url.startsWith(self.location.origin)) {
        e.respondWith(
            caches.match(e.request).then(cachedResponse => {
                if (cachedResponse) {
                    return cachedResponse;
                }

                return caches.open(RUNTIME).then(cache => {
                    return fetch(e.request).then(response => {
                        // Copy of response set into runtime cache
                        return cache.put(e.request, response.clone()).then(() => {
                            return response;
                        });
                    });
                });
            })
        );
    }
});