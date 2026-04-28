import React, { useEffect } from "react";
import { useUser } from "../contexts/UserContext";
import { requestForToken, onMessageListener } from "../firebase";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const FCMManager = () => {
  const { user } = useUser();

  useEffect(() => {
    const registerFCM = async () => {
      if (user) {
        try {
          const fcmToken = await requestForToken();
          if (fcmToken) {
            await DataService.updateFCMToken({ token: fcmToken });
            console.log("FCM Token registered successfully");
          }
        } catch (error) {
          console.error("Error registering FCM token:", error);
        }
      }
    };

    registerFCM();
  }, [user]);

  useEffect(() => {
    const unsubscribe = onMessageListener((payload) => {
      console.log("Foreground notification received:", payload);
      try {
        const audio = new Audio("/notification.mp3");
        audio.play().catch((err) => console.log("Audio play prevented:", err));
      } catch (e) {}

      const title =
        payload?.data?.title ||
        payload?.notification?.title ||
        "New Notification";
      const body = payload?.data?.body || payload?.notification?.body || "";
      const link = payload?.data?.link;

      toast.info(
        <div>
          <strong>{title}</strong>
          <p className="mb-0">{body}</p>
        </div>,
        {
          onClick: () => {
            if (link) {
              window.location.href = link;
            }
          },
          autoClose: 5000,
          style: { cursor: link ? "pointer" : "default" },
        },
      );
    });

    return () => {
      if (typeof unsubscribe === "function") {
        unsubscribe();
      }
    };
  }, []);

  return null;
};

export default FCMManager;
