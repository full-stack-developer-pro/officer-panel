import { initializeApp } from "firebase/app";
import { getMessaging, getToken, onMessage } from "firebase/messaging";

const firebaseConfig = {
  apiKey: "AIzaSyAgUjE2hYVFW101xXxJHz8PYU4oGpIV1-A",
  authDomain: "security-base-group-4dbe8.firebaseapp.com",
  projectId: "security-base-group-4dbe8",
  storageBucket: "security-base-group-4dbe8.firebasestorage.app",
  messagingSenderId: "1092774881645",
  appId: "1:1092774881645:web:8a0532e59e7ebd77f79264",
  measurementId: "G-30QRFKP7SD",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const messaging = getMessaging(app);

export const requestForToken = async () => {
  try {
    const currentToken = await getToken(messaging, {
      vapidKey:
        "BKat9LXsOyiw5B4uF1VgxxulDUAwJKChcgaG9WP9EtMtdxv96yCQYp-9QBE7NG6uX7DddJvRupnUyDIsILHIMAQ",
    });
    if (currentToken) {
      console.log("Current token for client: ", currentToken);
      return currentToken;
    } else {
      console.log(
        "No registration token available. Request permission to generate one.",
      );
      return null;
    }
  } catch (err) {
    console.log("An error occurred while retrieving token. ", err);
    return null;
  }
};

export const onMessageListener = (callback) => {
  return onMessage(messaging, (payload) => {
    console.log("On Message Listener: ", payload);
    if (callback) callback(payload);
  });
};

export { messaging };
