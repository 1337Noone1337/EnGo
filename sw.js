const CACHE_NAME = 'engo-cache-v12'; /* ⬅️ ВЕРСИЯ ОБНОВЛЕНА */
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './script.js',
  './words.js',
  './words.json', /* ⬅️ ДОБАВЛЕН ФАЙЛ СО СЛОВАМИ */
  './manifest.json',
  './icon.png'
];

// Устанавливаем кэш
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
  self.skipWaiting();
});

// Активируем и удаляем старый кэш (если обновил версию)
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Перехватываем запросы: сначала сеть, если нет сети — берем из кэша
self.addEventListener('fetch', (e) => {
  e.respondWith(
    fetch(e.request).catch(() => {
      return caches.match(e.request);
    })
  );
});