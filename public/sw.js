/* Ojaskaraa phone apps: shows notifications and opens the right page when one is tapped. */
// Only notifications. It is registered on /client/notify/ or /admin/notify/, where there are no
// pages, so pages and photos always load straight from the internet, untouched.
self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("push", (event) => {
  let note = {};
  try {
    note = event.data ? event.data.json() : {};
  } catch (e) {
    note = { title: "Ojaskaraa Builders", body: event.data ? event.data.text() : "" };
  }
  const admin = self.registration.scope.includes("/admin/");
  event.waitUntil(
    self.registration.showNotification(note.title || "Ojaskaraa Builders", {
      body: note.body || "",
      icon: admin ? "/app/admin-192.png" : "/app/client-192.png",
      tag: note.tag,
      renotify: Boolean(note.tag),
      data: { url: note.url || (admin ? "/admin" : "/client") },
    }),
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  const admin = self.registration.scope.includes("/admin/");
  const url = new URL((event.notification.data && event.notification.data.url) || "/", self.location.origin);
  if (url.origin !== self.location.origin) return;
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((wins) => {
      for (const w of wins) {
        if (new URL(w.url).pathname.startsWith(admin ? "/admin" : "/client") && "focus" in w) {
          w.navigate(url.href);
          return w.focus();
        }
      }
      return self.clients.openWindow(url.href);
    }),
  );
});
