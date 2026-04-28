// Give the service worker access to Firebase Messaging.
// Note that you can only use Firebase Messaging here. Other Firebase libraries
// are not available in the service worker.
importScripts(
  "https://www.gstatic.com/firebasejs/9.22.1/firebase-app-compat.js",
);
importScripts(
  "https://www.gstatic.com/firebasejs/9.22.1/firebase-messaging-compat.js",
);

// Initialize the Firebase app in the service worker by passing in
// your app's Firebase config object.
// https://firebase.google.com/docs/web/setup#config-object
firebase.initializeApp({
  apiKey: "AIzaSyAgUjE2hYVFW101xXxJHz8PYU4oGpIV1-A",
  authDomain: "security-base-group-4dbe8.firebaseapp.com",
  projectId: "security-base-group-4dbe8",
  storageBucket: "security-base-group-4dbe8.firebasestorage.app",
  messagingSenderId: "1092774881645",
  appId: "1:1092774881645:web:8a0532e59e7ebd77f79264",
  measurementId: "G-30QRFKP7SD",
});

// Retrieve an instance of Firebase Messaging so that it can handle background
// messages.
const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  console.log(
    "[firebase-messaging-sw.js] Received background message ",
    payload,
  );

  const notificationTitle = payload.data?.title || "New Notification";
  const notificationOptions = {
    body: payload.data?.body || payload.data?.message || "",
    icon: "/logo192.png",
    data: payload.data,
    sound: "/notification.mp3",
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});

self.addEventListener('notificationclick', function(event) {
  console.log('[firebase-messaging-sw.js] Notification click received.', event);
  
  event.notification.close();

  // Retrieve the link from the data payload, fallback to root if not found
  const urlToOpen = event.notification.data?.link || '/';

  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      // If a window is already open, focus it and navigate to the new URL
      if (windowClients.length > 0) {
        const client = windowClients[0];
        if ('focus' in client) {
          client.focus();
        }
        if ('navigate' in client) {
          return client.navigate(urlToOpen);
        }
      }

      // If no window is open, open a new window/PWA with the target URL
      if (clients.openWindow) {
        return clients.openWindow(urlToOpen);
      }
    })
  );
});
