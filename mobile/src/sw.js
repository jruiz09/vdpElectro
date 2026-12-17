/// <reference lib="webworker" />

import { precacheAndRoute } from 'workbox-precaching';

// 👇 OBLIGATORIO PARA injectManifest
precacheAndRoute(self.__WB_MANIFEST);

// 🔔 PUSH
self.addEventListener("push", function (event) {
  if (!event.data) return;

  const data = event.data.json();

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "/vite.png",
      badge: "/vite.png",
      vibrate: [200, 100, 200],
      data: {
        url: "/",
      },
    })
  );
});

// 🔁 CLICK
self.addEventListener("notificationclick", function (event) {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});
