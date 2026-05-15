/* mv-sw.js — Marcus Vance Service Worker v11
   Place at WordPress root: /mv-sw.js
   Handles: Push Notifications + basic offline cache */
'use strict';

const CACHE = 'mv-v11';
const PRECACHE = ['/offline.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(PRECACHE).catch(() => {})));
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys =>
    Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
  ));
  self.clients.claim();
});

// Push notification handler
self.addEventListener('push', e => {
  let data = { title: 'Marcus Vance', body: 'New update available!', icon: '/wp-content/uploads/2026/05/marcus-vance-logo-transparent.png' };
  try { if (e.data) data = { ...data, ...e.data.json() }; } catch {}
  e.waitUntil(self.registration.showNotification(data.title, {
    body:  data.body,
    icon:  data.icon || '/wp-content/uploads/2026/05/marcus-vance-logo-transparent.png',
    badge: '/wp-content/uploads/2026/05/marcus-vance-logo-transparent.png',
    data:  { url: data.url || 'https://marcusvance.com' },
    vibrate: [100, 50, 100],
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(clients.openWindow(e.notification.data?.url || 'https://marcusvance.com'));
});
