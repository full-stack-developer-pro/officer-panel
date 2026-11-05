import React, { useEffect } from "react";
import { useUser } from "../contexts/UserContext";
import { requestForToken, onMessageListener } from "../firebase";
import DataService from "../services/data.service";
import { toast } from "react-toastify";

const FCMManager = () => {
  const { user } = useUser();

  const registerFCM = async (isManual = false) => {
    if (user) {
      try {
        const fcmToken = await requestForToken();
        if (fcmToken) {
          await DataService.updateFCMToken({ token: fcmToken });
          if (isManual) toast.success("Notifications enabled!");
        } else if (isManual) {
          toast.warn("Notification permission was not granted.");
        }
      } catch (error) {
        console.error("Error registering FCM token:", error);

        const errCode = String(error?.code || "");
        const errMsg = String(error?.message || "");

        if (
          errCode.includes("permission") ||
          errMsg.includes("permission") ||
          errCode.includes("blocked")
        ) {
          toast.error(
            <div
              onClick={() => registerFCM(true)}
              style={{ cursor: "pointer" }}
            >
              <strong>Notifications Disabled</strong>
              <p className="mb-0">Click here to enable real-time alerts.</p>
            </div>,
            {
              autoClose: false,
              toastId: "fcm-permission-error",
            },
          );
        }
      }
    }
  };

  useEffect(() => {
    registerFCM();
  }, [user]);

  useEffect(() => {
    const unsubscribe = onMessageListener((payload) => {
      try {
        const audio = new Audio("/notification.mp3");
        audio.play().catch((err) => console.log("Audio play prevented:", err));
      } catch (e) { }

      const title =
        payload?.data?.title ||
        payload?.notification?.title ||
        "New Notification";
      const body = payload?.data?.body || payload?.notification?.body || "";
      const link = payload?.data?.link;

      // Always show toast as it's more reliable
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


      if (Notification.permission === "granted") {
        navigator.serviceWorker.ready.then((registration) => {
          registration.showNotification(title, {
            body: body,
            icon: "/logo192.png",
            data: { link: link },
          });
        });
      } else if (Notification.permission === "default") {
      }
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
