import { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { toast } from "react-toastify";
import ChatService, {
  disconnectChatSocket,
  getUnreadCounts,
} from "../services/chat.service";
import { playNotificationChime } from "../services/notificationSound";

const UserContext = createContext();

const UserProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch (error) {
      console.error("Error parsing user from localStorage:", error);
      return null;
    }
  });
  const [unreadChatCount, setUnreadChatCount] = useState(0);
  const socketRef = useRef(null);

  const refreshUnreadCount = useCallback(async () => {
    try {
      const data = await getUnreadCounts();
      if (typeof data?.totalUnread === "number") {
        setUnreadChatCount(data.totalUnread);
      }
    } catch (e) {
      // Ignored
    }
  }, []);

  const updateUser = (newUserData) => {
    setUser(newUserData);
    localStorage.setItem("user", JSON.stringify(newUserData));
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!user || !token) {
      if (socketRef.current) {
        disconnectChatSocket();
        socketRef.current = null;
      }
      setUnreadChatCount(0);
      return;
    }

    refreshUnreadCount();

    const socket = ChatService.getChatSocket();
    socketRef.current = socket;
    if (!socket) return;

    const handleIncomingMessage = (msg) => {
      const currentUserId = user?._id || user?.id;
      const recipientId = typeof msg.to === "object" ? msg.to?._id : msg.to;
      if (String(recipientId) === String(currentUserId)) {
        const isChatPage = window.location.pathname.includes("/chat");
        if (!isChatPage || document.hidden) {
          playNotificationChime();
          setUnreadChatCount((prev) => prev + 1);

          const senderName =
            (typeof msg.from === "object" &&
              (msg.from?.firstName || msg.from?.userName)) ||
            "SBG Admin";
          const snippet =
            msg.message || (msg.file ? "📎 Sent an attachment" : "Sent a message");

          toast.info(
            <div style={{ cursor: "pointer" }}>
              <strong>💬 {senderName}</strong>
              <p className="mb-0 text-truncate" style={{ maxWidth: 240, fontSize: "13px" }}>
                {snippet}
              </p>
            </div>,
            {
              onClick: () => {
                window.location.href = "/dashboard/chat";
              },
              autoClose: 6000,
            },
          );
        }
      }
    };

    const handleMessagesRead = () => {
      refreshUnreadCount();
    };

    socket.on("role-chat:message", handleIncomingMessage);
    socket.on("role-chat:messages-read", handleMessagesRead);

    return () => {
      socket.off("role-chat:message", handleIncomingMessage);
      socket.off("role-chat:messages-read", handleMessagesRead);
    };
  }, [user, refreshUnreadCount]);

  const value = {
    user,
    updateUser,
    unreadChatCount,
    setUnreadChatCount,
    refreshUnreadCount,
  };

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
};

const useUser = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error("useUser must be used within a UserProvider");
  }
  return context;
};

export { UserContext, UserProvider, useUser };
