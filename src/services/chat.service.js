import io from "socket.io-client";
import AuthService from "./auth.service";
import DataService from "./data.service";
import axios from "axios";
import { requestForToken } from "../firebase";

const API_URL = "https://sbg.ingenioushitech.com/";

let socketInstance = null;

/**
 * Get or initialize the singleton Socket.io client.
 */
export const getChatSocket = () => {
  const token = AuthService.getCurrentUserTokken();
  const currentUser = AuthService.getCurrentUser();
  if (!token) {
    if (socketInstance) {
      socketInstance.disconnect();
      socketInstance = null;
    }
    return null;
  }

  if (socketInstance && socketInstance.connected) {
    return socketInstance;
  }

  if (!socketInstance) {
    socketInstance = io(API_URL, {
      auth: { token },
      transports: ["websocket", "polling"],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    socketInstance.on("connect", () => {
      const uid = currentUser?._id || currentUser?.id;
      if (uid) {
        socketInstance.emit("user-join", uid);
      }
    });

    socketInstance.on("connect_error", (error) => {
      console.warn("Chat Socket connection error:", error.message);
    });
  } else if (!socketInstance.connected) {
    socketInstance.auth = { token };
    socketInstance.connect();
    const uid = currentUser?._id || currentUser?.id;
    if (uid) {
      socketInstance.emit("user-join", uid);
    }
  }

  return socketInstance;
};

export const disconnectChatSocket = () => {
  if (socketInstance) {
    socketInstance.disconnect();
    socketInstance = null;
  }
};

export const getUnreadCounts = async () => {
  const token = AuthService.getCurrentUserTokken();
  if (!token) return { totalUnread: 0, unreadMap: {}, conversations: {} };
  try {
    const res = await axios.get(`${API_URL}api/chat/unread-counts`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return res?.data || { totalUnread: 0, unreadMap: {}, conversations: {} };
  } catch (error) {
    console.warn("Could not fetch unread counts:", error.message);
    return { totalUnread: 0, unreadMap: {}, conversations: {} };
  }
};

export const getRoleChatMessages = async (peerId, params = {}) => {
  const token = AuthService.getCurrentUserTokken();
  return axios.get(`${API_URL}api/chat/role-messages/${peerId}`, {
    params,
    headers: { Authorization: `Bearer ${token}` },
  });
};

export const uploadChatFile = async (file) => {
  const token = AuthService.getCurrentUserTokken();
  const formData = new FormData();
  formData.append("file", file);

  return axios.post(`${API_URL}api/chat/file-send`, formData, {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "multipart/form-data",
    },
  });
};

export const registerChatFCMToken = async () => {
  try {
    const fcmToken = await requestForToken();
    if (fcmToken) {
      await DataService.updateFCMToken({ token: fcmToken });
      return fcmToken;
    }
  } catch (err) {
    console.warn("FCM token registration error:", err);
  }
  return null;
};

/**
 * Fetch Admin / Superadmin contacts for Officer Live Chat.
 */
export const getChatContacts = async (currentUserId) => {
  const token = AuthService.getCurrentUserTokken();
  const headers = { Authorization: `Bearer ${token}` };

  const rolesToFetch = ["admin", "superadmin"];

  try {
    const roleRequests = rolesToFetch.map((role) =>
      axios
        .get(`${API_URL}api/officer/getAll`, {
          params: { role, dropdown: "true" },
          headers,
        })
        .then((res) => res?.data?.data || [])
        .catch(() => []),
    );

    const unreadRequest = getUnreadCounts().catch(() => ({
      totalUnread: 0,
      unreadMap: {},
      conversations: {},
    }));

    const [roleResults, unreadInfo] = await Promise.all([
      Promise.all(roleRequests),
      unreadRequest,
    ]);

    const allUsers = roleResults.flat();
    const unreadMap = unreadInfo?.unreadMap || {};
    const conversations = unreadInfo?.conversations || {};

    const seen = new Set();
    const contacts = [];

    for (const u of allUsers) {
      if (!u || !u._id) continue;
      const uid = String(u._id);
      if (currentUserId && uid === String(currentUserId)) continue;
      if (seen.has(uid)) continue;
      seen.add(uid);

      const conv = conversations[uid];
      const unreadCount = unreadMap[uid] || 0;
      const fullName = `${u.firstName || ""} ${u.lastName || ""}`.trim();

      contacts.push({
        _id: u._id,
        userName: u.userName || fullName || "SBG Admin",
        fullName: fullName || u.userName || "SBG Admin",
        firstName: u.firstName || "",
        lastName: u.lastName || "",
        role: u.role || "admin",
        emailAddress: u.emailAddress || "",
        profileImage: u.profileImage || null,
        isActive: typeof u.isActive !== "undefined" ? u.isActive : true,
        unreadCount,
        lastMessage: conv?.lastMessage || "",
        lastFile: conv?.lastFile || null,
        lastCreatedAt: conv?.lastCreatedAt || null,
        lastSender: conv?.lastSender || null,
      });
    }

    contacts.sort((a, b) => {
      if ((b.unreadCount || 0) !== (a.unreadCount || 0)) {
        return (b.unreadCount || 0) - (a.unreadCount || 0);
      }
      if (a.lastCreatedAt && b.lastCreatedAt) {
        return new Date(b.lastCreatedAt) - new Date(a.lastCreatedAt);
      }
      if (a.lastCreatedAt) return -1;
      if (b.lastCreatedAt) return 1;
      return (a.fullName || a.userName || "").localeCompare(
        b.fullName || b.userName || "",
      );
    });

    return {
      contacts,
      totalUnread: unreadInfo?.totalUnread || 0,
      unreadMap,
      conversations,
    };
  } catch (error) {
    console.error("Failed to fetch admin chat contacts:", error);
    return {
      contacts: [],
      totalUnread: 0,
      unreadMap: {},
      conversations: {},
    };
  }
};

const ChatService = {
  getChatSocket,
  disconnectChatSocket,
  getRoleChatMessages,
  uploadChatFile,
  getChatContacts,
  getUnreadCounts,
  registerChatFCMToken,
  API_URL,
};

export default ChatService;
