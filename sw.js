const CACHE_NAME = 'giro-italia-cache-v12'; // Cambia questo numero (v13, v14...) ad ogni grosso aggiornamento futuro

// Installazione: salva la pagina nella cache
self.addEventListener('install', (event) => {
    self.skipWaiting(); // Forza il nuovo Service Worker a diventare attivo subito
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(['./', './index.html']);
        })
    );
});

// Attivazione: elimina le vecchie cache per non occupare spazio inutile
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        })
    );
    self.clients.claim(); // Prende il controllo di tutte le schede aperte
});

// Strategia di Rete: "Network First" (Prova a scaricare, se non c'è internet usa la cache)
self.addEventListener('fetch', (event) => {
    // Se la richiesta è per la pagina HTML principale
    if (event.request.mode === 'navigate') {
        event.respondWith(
            fetch(event.request)
                .then((response) => {
                    // Se internet funziona, scarica la versione nuova e aggiorna la cache
                    const responseClone = response.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                    return response;
                })
                .catch(() => {
                    // Se sei offline, usa la versione salvata nella cache
                    return caches.match(event.request);
                })
        );
    } else {
        // Per i font e altre risorse, usa la cache se c'è, altrimenti scarica
        event.respondWith(
            caches.match(event.request).then((response) => {
                return response || fetch(event.request);
            })
        );
    }
});
