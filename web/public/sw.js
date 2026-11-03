// Minimal service worker so browsers offer "앱 설치" (app/manifest.ts).
// It caches nothing: every page and file still comes from the server, so access checks stay as they are.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
