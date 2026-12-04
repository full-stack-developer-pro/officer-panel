import React, { useState, useEffect, useRef, useCallback } from "react";
import AuthService from "../../services/auth.service";
import { useUser } from "../../contexts/UserContext";
import ChatService from "../../services/chat.service";
import { playNotificationChime } from "../../services/notificationSound";
import moment from "moment-timezone";
import EmojiPicker from "emoji-picker-react";
import { toast } from "react-toastify";
import "../../customCss/Chat.css";

import {
  Box,
  Typography,
  TextField,
  IconButton,
  Avatar,
  Badge,
  Chip,
  CircularProgress,
  Tooltip,
  Dialog,
  DialogContent,
  DialogTitle,
  Button,
} from "@mui/material";

import SendIcon from "@mui/icons-material/Send";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import InsertEmoticonIcon from "@mui/icons-material/InsertEmoticon";
import SearchIcon from "@mui/icons-material/Search";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import CloseIcon from "@mui/icons-material/Close";
import DoneIcon from "@mui/icons-material/Done";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import RefreshIcon from "@mui/icons-material/Refresh";
import DownloadIcon from "@mui/icons-material/Download";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import DescriptionIcon from "@mui/icons-material/Description";
import ImageIcon from "@mui/icons-material/Image";
import ForumIcon from "@mui/icons-material/Forum";
import ShieldIcon from "@mui/icons-material/Shield";
import AdminPanelSettingsIcon from "@mui/icons-material/AdminPanelSettings";
import VisibilityIcon from "@mui/icons-material/Visibility";
import OpenInNewIcon from "@mui/icons-material/OpenInNew";

const OfficerChat = () => {
  const { setUnreadChatCount, refreshUnreadCount } = useUser();
  const user = AuthService.getCurrentUser();
  const currentUserId = user?._id || user?.id;

  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all"); // 'all' | 'unread'
  const [selectedContact, setSelectedContact] = useState(null);

  const PAGE_LIMIT = 40;
  const [messages, setMessages] = useState([]);
  const [messagesLoading, setMessagesLoading] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMoreMessages, setHasMoreMessages] = useState(false);
  const [isLoadingOlder, setIsLoadingOlder] = useState(false);
  const [inputMessage, setInputMessage] = useState("");
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [socketConnected, setSocketConnected] = useState(false);

  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreviewUrl, setFilePreviewUrl] = useState(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);

  const [lightboxImage, setLightboxImage] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);

  const socketRef = useRef(null);
  const messagesEndRef = useRef(null);
  const messagesContainerRef = useRef(null);
  const fileInputRef = useRef(null);
  const selectedContactRef = useRef(selectedContact);

  useEffect(() => {
    selectedContactRef.current = selectedContact;
  }, [selectedContact]);

  useEffect(() => {
    document.title = "SBG Officer Portal || Live Chat";
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
    ChatService.registerChatFCMToken();
  }, []);

  const scrollToBottom = (behavior = "smooth") => {
    messagesEndRef.current?.scrollIntoView({ behavior });
  };

  const handleSelectContact = useCallback(async (contact) => {
    if (!contact) return;
    setSelectedContact(contact);
    setShowEmojiPicker(false);
    setSelectedFile(null);
    setFilePreviewUrl(null);
    setPage(1);
    setHasMoreMessages(false);

    setContacts((prev) =>
      prev.map((c) =>
        String(c._id) === String(contact._id) ? { ...c, unreadCount: 0 } : c,
      ),
    );

    if (socketRef.current?.connected) {
      socketRef.current.emit("role-chat:join", { peerId: contact._id });
      socketRef.current.emit("role-chat:mark-read", { peerId: contact._id });
    }

    if (refreshUnreadCount) {
      refreshUnreadCount();
    }

    try {
      setMessagesLoading(true);
      const res = await ChatService.getRoleChatMessages(contact._id, {
        page: 1,
        limit: PAGE_LIMIT,
      });

      if (res?.data?.success) {
        setMessages(res.data.messages || []);
        setHasMoreMessages(Boolean(res.data.pagination?.hasMore));
        setTimeout(() => scrollToBottom("auto"), 80);
      }
    } catch (err) {
      console.error("Error loading chat messages:", err);
      toast.error(err?.response?.data?.message || "Error loading messages.");
      setMessages([]);
    } finally {
      setMessagesLoading(false);
    }
  }, []);

  const loadContacts = useCallback(async () => {
    try {
      setContactsLoading(true);
      const res = await ChatService.getChatContacts(currentUserId);
      const list = Array.isArray(res) ? res : res?.contacts || [];
      setContacts(list);
      if (res?.totalUnread !== undefined) {
        setUnreadChatCount(res.totalUnread);
      }
      if (list.length === 1 && !selectedContactRef.current) {
        handleSelectContact(list[0]);
      }
    } catch (err) {
      console.error("Failed to load contacts:", err);
      toast.error("Unable to load admin contacts.");
    } finally {
      setContactsLoading(false);
    }
  }, [currentUserId, handleSelectContact, setUnreadChatCount]);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const showDesktopNotification = (msg) => {
    if (
      "Notification" in window &&
      Notification.permission === "granted" &&
      !document.hasFocus()
    ) {
      try {
        const text =
          msg.message || (msg.file ? "Sent you an attachment" : "New message");
        const notif = new Notification("SBG Admin Chat", {
          body: text,
          icon: "/favicon.ico",
        });
        notif.onclick = () => {
          window.focus();
        };
      } catch (e) {
        // Ignored
      }
    }
  };

  useEffect(() => {
    const socket = ChatService.getChatSocket();
    socketRef.current = socket;

    if (!socket) return;

    if (socket.connected) {
      setSocketConnected(true);
    }

    const onConnect = () => {
      setSocketConnected(true);
      if (selectedContactRef.current?._id) {
        socket.emit("role-chat:join", {
          peerId: selectedContactRef.current._id,
        });
      }
    };
    const onDisconnect = () => setSocketConnected(false);

    const onMessage = (msg) => {
      const activePeer = selectedContactRef.current;
      const senderId = typeof msg.from === "object" ? msg.from?._id : msg.from;
      const recipientId = typeof msg.to === "object" ? msg.to?._id : msg.to;

      const isCurrentConversation =
        activePeer &&
        (String(senderId) === String(activePeer._id) ||
          String(recipientId) === String(activePeer._id));

      if (isCurrentConversation) {
        setMessages((prev) => {
          if (prev.some((m) => m._id && String(m._id) === String(msg._id))) {
            return prev;
          }
          return [...prev, msg];
        });

        if (String(senderId) === String(activePeer._id)) {
          playNotificationChime();
          socket.emit("role-chat:mark-read", { peerId: activePeer._id });
        }

        setTimeout(() => scrollToBottom("smooth"), 100);
      } else {
        if (String(senderId) !== String(currentUserId)) {
          playNotificationChime();
          showDesktopNotification(msg);
        }
      }

      setContacts((prev) => {
        const updated = prev.map((c) => {
          const isPeer =
            String(c._id) === String(senderId) ||
            String(c._id) === String(recipientId);

          if (isPeer) {
            const isUnread =
              !isCurrentConversation && String(senderId) === String(c._id);
            return {
              ...c,
              lastMessage: msg.message || (msg.file ? "📎 Attachment" : ""),
              lastCreatedAt: msg.createdAt || new Date().toISOString(),
              lastMessageTime: msg.createdAt || new Date().toISOString(),
              unreadCount: isUnread
                ? (c.unreadCount || 0) + 1
                : isCurrentConversation
                  ? 0
                  : c.unreadCount || 0,
            };
          }
          return c;
        });

        return [...updated].sort((a, b) => {
          if ((b.unreadCount || 0) !== (a.unreadCount || 0)) {
            return (b.unreadCount || 0) - (a.unreadCount || 0);
          }
          const timeA = a.lastCreatedAt || a.lastMessageTime;
          const timeB = b.lastCreatedAt || b.lastMessageTime;
          if (timeA && timeB) return new Date(timeB) - new Date(timeA);
          if (timeA) return -1;
          if (timeB) return 1;
          return 0;
        });
      });
    };

    const onMessagesRead = ({ from, to }) => {
      const activePeer = selectedContactRef.current;
      if (activePeer && String(to) === String(activePeer._id)) {
        setMessages((prev) =>
          prev.map((m) => {
            const mSender = typeof m.from === "object" ? m.from?._id : m.from;
            if (String(mSender) === String(currentUserId)) {
              return { ...m, isRead: true };
            }
            return m;
          }),
        );
      }

      setContacts((prev) =>
        prev.map((c) => {
          if (
            String(c._id) === String(from) &&
            String(to) === String(currentUserId)
          ) {
            return { ...c, unreadCount: 0 };
          }
          return c;
        }),
      );
    };

    const onError = (data) => {
      console.warn("Role Chat Socket Error:", data?.message);
    };

    socket.on("connect", onConnect);
    socket.on("disconnect", onDisconnect);
    socket.on("role-chat:message", onMessage);
    socket.on("role-chat:messages-read", onMessagesRead);
    socket.on("role-chat:error", onError);

    return () => {
      socket.off("connect", onConnect);
      socket.off("disconnect", onDisconnect);
      socket.off("role-chat:message", onMessage);
      socket.off("role-chat:messages-read", onMessagesRead);
      socket.off("role-chat:error", onError);
    };
  }, [currentUserId]);

  useEffect(() => {
    const total = contacts.reduce((sum, c) => sum + (c.unreadCount || 0), 0);
    setUnreadChatCount(total);
  }, [contacts, setUnreadChatCount]);

  const handleLoadOlderMessages = async () => {
    if (!selectedContact || isLoadingOlder || !hasMoreMessages) return;

    const container = messagesContainerRef.current;
    const oldScrollHeight = container ? container.scrollHeight : 0;
    const nextPage = page + 1;

    try {
      setIsLoadingOlder(true);
      const res = await ChatService.getRoleChatMessages(selectedContact._id, {
        page: nextPage,
        limit: PAGE_LIMIT,
      });

      if (res?.data?.success) {
        const olderMessages = res.data.messages || [];
        setMessages((prev) => {
          const existingIds = new Set(prev.map((m) => String(m._id)));
          const uniqueOlder = olderMessages.filter(
            (m) => !existingIds.has(String(m._id)),
          );
          return [...uniqueOlder, ...prev];
        });

        setPage(nextPage);
        setHasMoreMessages(Boolean(res.data.pagination?.hasMore));

        requestAnimationFrame(() => {
          if (container) {
            const newScrollHeight = container.scrollHeight;
            container.scrollTop = newScrollHeight - oldScrollHeight;
          }
        });
      }
    } catch (err) {
      console.error("Error loading older messages:", err);
    } finally {
      setIsLoadingOlder(false);
    }
  };

  const handleScrollMessages = (e) => {
    const { scrollTop } = e.currentTarget;
    if (
      scrollTop < 40 &&
      hasMoreMessages &&
      !isLoadingOlder &&
      !messagesLoading
    ) {
      handleLoadOlderMessages();
    }
  };

  const handleSendMessage = (e) => {
    if (e) e.preventDefault();

    const trimmed = inputMessage.trim();
    if (!trimmed && !selectedFile) return;

    if (selectedFile) {
      handleSendFile();
      return;
    }

    if (!selectedContact) return;

    if (!socketRef.current || !socketRef.current.connected) {
      toast.error("Chat socket is currently disconnected. Reconnecting...");
      ChatService.getChatSocket();
      return;
    }

    socketRef.current.emit("role-chat:send-message", {
      peerId: selectedContact._id,
      message: trimmed,
    });

    setInputMessage("");
    setShowEmojiPicker(false);
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 25 * 1024 * 1024) {
      toast.error("File size exceeds 25MB limit.");
      return;
    }

    setSelectedFile(file);

    if (file.type.startsWith("image/")) {
      const url = URL.createObjectURL(file);
      setFilePreviewUrl(url);
    } else {
      setFilePreviewUrl(null);
    }
  };

  const handleClearSelectedFile = () => {
    if (filePreviewUrl) {
      URL.revokeObjectURL(filePreviewUrl);
    }
    setSelectedFile(null);
    setFilePreviewUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSendFile = async () => {
    if (!selectedFile || !selectedContact) return;

    try {
      setIsUploadingFile(true);
      const res = await ChatService.uploadChatFile(selectedFile);
      const hostedUrl = res?.data?.url;

      if (!hostedUrl) {
        throw new Error("Server did not return a valid file URL.");
      }

      if (socketRef.current?.connected) {
        socketRef.current.emit("role-chat:send-file", {
          peerId: selectedContact._id,
          file: hostedUrl,
        });
      }

      if (inputMessage.trim() && socketRef.current?.connected) {
        socketRef.current.emit("role-chat:send-message", {
          peerId: selectedContact._id,
          message: inputMessage.trim(),
        });
        setInputMessage("");
      }

      handleClearSelectedFile();
    } catch (err) {
      console.error("Error uploading chat file:", err);
      toast.error(err?.response?.data?.message || "File upload failed.");
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleEmojiClick = (emojiData) => {
    if (emojiData?.emoji) {
      setInputMessage((prev) => prev + emojiData.emoji);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const filteredContacts = contacts.filter((c) => {
    const searchLower = searchQuery.toLowerCase();
    const matchesSearch =
      !searchQuery ||
      (c.fullName && c.fullName.toLowerCase().includes(searchLower)) ||
      (c.userName && c.userName.toLowerCase().includes(searchLower)) ||
      (c.firstName && c.firstName.toLowerCase().includes(searchLower)) ||
      (c.lastName && c.lastName.toLowerCase().includes(searchLower));

    if (!matchesSearch) return false;

    if (activeTab === "unread") {
      return (c.unreadCount || 0) > 0;
    }

    return true;
  });

  const getContactRoleBadge = (c) => (
    <span
      className="badge"
      style={{
        backgroundColor: "#084e8a",
        color: "#ffffff",
        fontSize: "10px",
        padding: "4px 8px",
        borderRadius: "10px",
        textTransform: "capitalize",
        fontWeight: 600,
      }}
    >
      {c.role || "Admin"}
    </span>
  );

  const formatMessageTime = (date) => {
    if (!date) return "";
    return moment(date).format("h:mm A");
  };

  const isImageFile = (url) => {
    if (!url) return false;
    return /\.(jpg|jpeg|png|gif|webp|bmp|svg)($|\?)/i.test(url);
  };

  const getFileName = (url) => {
    if (!url) return "Attachment";
    try {
      const parts = url.split("/");
      const clean = parts[parts.length - 1].split("?")[0];
      return decodeURIComponent(clean);
    } catch (e) {
      return "Attachment";
    }
  };

  const renderMessagesWithDateDividers = () => {
    let lastDate = null;
    const elements = [];

    messages.forEach((msg, idx) => {
      const msgDate = moment(msg.createdAt).format("YYYY-MM-DD");
      if (msgDate !== lastDate) {
        lastDate = msgDate;
        const displayDate = moment(msg.createdAt).calendar(null, {
          sameDay: "[Today]",
          lastDay: "[Yesterday]",
          lastWeek: "dddd, MMM D",
          sameElse: "MMMM D, YYYY",
        });

        elements.push(
          <div key={`date-${msgDate}-${idx}`} className="chat-date-divider">
            <span className="chat-date-chip">{displayDate}</span>
          </div>,
        );
      }

      const senderId = typeof msg.from === "object" ? msg.from?._id : msg.from;
      const isSentByMe = String(senderId) === String(currentUserId);
      const isRead = msg.isRead;

      elements.push(
        <div
          key={msg._id || `msg-${idx}`}
          className={`chat-message-row ${isSentByMe ? "sent" : "received"}`}
        >
          <div className={`chat-bubble ${isSentByMe ? "sent" : "received"}`}>
            {!isSentByMe && (
              <span className="chat-bubble-sender">
                {selectedContact?.fullName ||
                  msg.from?.userName ||
                  selectedContact?.userName ||
                  "SBG Admin"}
              </span>
            )}

            {msg.file && (
              <Box sx={{ my: 0.5 }}>
                {isImageFile(msg.file) ? (
                  <img
                    src={msg.file}
                    alt="attachment"
                    className="chat-attachment-img"
                    onClick={() => setLightboxImage(msg.file)}
                  />
                ) : (
                  <div
                    role="button"
                    tabIndex={0}
                    className="chat-attachment-doc"
                    onClick={() => {
                      if (msg.file.toLowerCase().endsWith(".pdf")) {
                        setPreviewDoc({
                          url: msg.file,
                          title: getFileName(msg.file),
                          isPdf: true,
                        });
                      } else {
                        window.open(msg.file, "_blank", "noopener,noreferrer");
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        if (msg.file.toLowerCase().endsWith(".pdf")) {
                          setPreviewDoc({
                            url: msg.file,
                            title: getFileName(msg.file),
                            isPdf: true,
                          });
                        } else {
                          window.open(
                            msg.file,
                            "_blank",
                            "noopener,noreferrer",
                          );
                        }
                      }
                    }}
                    style={{ cursor: "pointer" }}
                  >
                    {msg.file.toLowerCase().endsWith(".pdf") ? (
                      <PictureAsPdfIcon
                        sx={{ color: "#dc2626", fontSize: 30 }}
                      />
                    ) : (
                      <DescriptionIcon
                        sx={{ color: "#084e8a", fontSize: 30 }}
                      />
                    )}
                    <div className="chat-doc-info">
                      <div className="chat-doc-title">
                        {getFileName(msg.file)}
                      </div>
                      <div className="chat-doc-sub">
                        {msg.file.toLowerCase().endsWith(".pdf")
                          ? "Click to preview PDF"
                          : "Click to download or view"}
                      </div>
                    </div>
                    {msg.file.toLowerCase().endsWith(".pdf") ? (
                      <Tooltip title="Preview PDF in popup">
                        <IconButton
                          size="small"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewDoc({
                              url: msg.file,
                              title: getFileName(msg.file),
                              isPdf: true,
                            });
                          }}
                          sx={{ color: "#084e8a" }}
                        >
                          <VisibilityIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    ) : (
                      <DownloadIcon sx={{ color: "#64748b", fontSize: 20 }} />
                    )}
                  </div>
                )}
              </Box>
            )}

            {msg.message && <p className="chat-bubble-text">{msg.message}</p>}

            <div className="chat-bubble-meta">
              <span>{formatMessageTime(msg.createdAt)}</span>
              {isSentByMe && (
                <span>
                  {isRead ? (
                    <DoneAllIcon className="chat-check-read" />
                  ) : (
                    <DoneIcon className="chat-check-sent" />
                  )}
                </span>
              )}
            </div>
          </div>
        </div>,
      );
    });

    return elements;
  };

  return (
    <div className="chat-container-card">
      {/* LEFT COLUMN: Admin Contacts */}
      <div className={`chat-sidebar ${selectedContact ? "mobile-hidden" : ""}`}>
        <div className="chat-sidebar-header">
          <div className="chat-user-status-row">
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Avatar
                sx={{
                  bgcolor: "#084e8a",
                  width: 38,
                  height: 38,
                  fontWeight: 700,
                }}
              >
                {(user?.firstName || user?.userName || "O")
                  .charAt(0)
                  .toUpperCase()}
              </Avatar>
              <div>
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 700, lineHeight: 1.2 }}
                >
                  {`${user?.firstName || ""} ${user?.lastName || ""}`.trim() ||
                    `@${user?.userName || "Officer"}`}
                </Typography>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ textTransform: "capitalize", fontWeight: 600 }}
                >
                  {user?.role || "Officer"}
                </Typography>
              </div>
            </Box>

            <div className="chat-live-indicator">
              <span className="chat-live-dot" />
              {socketConnected ? "Online" : "Connecting..."}
            </div>
          </div>

          <div className="chat-search-bar">
            <TextField
              placeholder="Search admin..."
              variant="outlined"
              size="small"
              fullWidth
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              InputProps={{
                startAdornment: (
                  <SearchIcon
                    fontSize="small"
                    sx={{ color: "#94a3b8", mr: 1 }}
                  />
                ),
                endAdornment: searchQuery && (
                  <IconButton size="small" onClick={() => setSearchQuery("")}>
                    <CloseIcon fontSize="small" />
                  </IconButton>
                ),
                sx: {
                  borderRadius: "20px",
                  backgroundColor: "#f1f5f9",
                  fontSize: "13px",
                },
              }}
            />
          </div>

          <div className="chat-filter-tabs">
            <button
              type="button"
              className={`chat-tab-pill ${activeTab === "all" ? "active" : ""}`}
              onClick={() => setActiveTab("all")}
            >
              All ({contacts.length})
            </button>
            <button
              type="button"
              className={`chat-tab-pill ${activeTab === "unread" ? "active" : ""
                }`}
              onClick={() => setActiveTab("unread")}
            >
              Unread
            </button>
          </div>
        </div>

        <div className="chat-contacts-scroll">
          {contactsLoading ? (
            <Box sx={{ py: 6, display: "flex", justifyContent: "center" }}>
              <CircularProgress size={28} sx={{ color: "#084e8a" }} />
            </Box>
          ) : filteredContacts.length === 0 ? (
            <Box sx={{ py: 6, textAlign: "center", px: 2 }}>
              <Typography variant="body2" color="text.secondary">
                No contacts found
              </Typography>
              <Typography variant="caption" color="text.disabled">
                {searchQuery
                  ? "Try a different search query."
                  : "No admin contacts available."}
              </Typography>
            </Box>
          ) : (
            filteredContacts.map((c) => {
              const isSelected =
                selectedContact &&
                String(selectedContact._id) === String(c._id);
              return (
                <div
                  key={c._id}
                  className={`chat-contact-item ${isSelected ? "active" : ""}`}
                  onClick={() => handleSelectContact(c)}
                >
                  <Badge
                    overlap="circular"
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                    variant="dot"
                    sx={{
                      "& .MuiBadge-badge": {
                        backgroundColor: "#16a34a",
                        color: "#16a34a",
                        boxShadow: "0 0 0 2px #fff",
                      },
                    }}
                  >
                    <Avatar
                      sx={{
                        bgcolor: isSelected ? "#084e8a" : "#64748b",
                        width: 44,
                        height: 44,
                        fontWeight: 700,
                        fontSize: "15px",
                      }}
                    >
                      {(c.fullName || c.userName || "A")
                        .charAt(0)
                        .toUpperCase()}
                    </Avatar>
                  </Badge>

                  <div className="chat-contact-info">
                    <div className="chat-contact-name-row">
                      <span className="chat-contact-name">
                        {c.fullName || `@${c.userName}`}
                      </span>
                      {(c.lastCreatedAt || c.lastMessageTime) && (
                        <span className="chat-contact-time">
                          {moment(
                            c.lastCreatedAt || c.lastMessageTime,
                          ).calendar(null, {
                            sameDay: "h:mm A",
                            lastDay: "[Yesterday]",
                            lastWeek: "ddd",
                            sameElse: "MM/DD/YY",
                          })}
                        </span>
                      )}
                    </div>

                    <div className="chat-contact-preview-row">
                      <div className="chat-contact-snippet">
                        <AdminPanelSettingsIcon
                          sx={{ fontSize: 13, color: "#084e8a" }}
                        />
                        <span className="text-truncate">
                          {c.lastMessage ||
                            (c.lastFile ? "📎 Attachment" : "") ||
                            "Tap to chat"}
                        </span>
                      </div>

                      {(c.unreadCount || 0) > 0 && (
                        <span className="chat-unread-badge">
                          {c.unreadCount}
                        </span>
                      )}
                    </div>

                    <div style={{ marginTop: "4px" }}>
                      {getContactRoleBadge(c)}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* RIGHT COLUMN: Active Chat Panel */}
      {selectedContact ? (
        <div className={`chat-main ${!selectedContact ? "mobile-hidden" : ""}`}>
          <div className="chat-main-header">
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <IconButton
                size="small"
                onClick={() => setSelectedContact(null)}
                sx={{
                  display: { xs: "inline-flex", md: "none" },
                  color: "#084e8a",
                }}
              >
                <ArrowBackIcon />
              </IconButton>

              <Avatar
                sx={{
                  bgcolor: "#084e8a",
                  width: 40,
                  height: 40,
                  fontWeight: 700,
                }}
              >
                {(selectedContact.fullName || selectedContact.userName || "A")
                  .charAt(0)
                  .toUpperCase()}
              </Avatar>

              <div>
                <h6 className="chat-header-title mb-2">
                  {selectedContact.fullName || `@${selectedContact.userName}`}
                </h6>
                <p className="chat-header-status">
                  {getContactRoleBadge(selectedContact)}
                  <span style={{ margin: "0 4px" }}>&bull;</span>
                  <span>Direct Message</span>
                </p>
              </div>
            </Box>

            <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
              <Tooltip title="Refresh Messages">
                <IconButton
                  size="small"
                  onClick={() => handleSelectContact(selectedContact)}
                  disabled={messagesLoading}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          </div>

          <div
            className="chat-messages-area"
            ref={messagesContainerRef}
            onScroll={handleScrollMessages}
          >
            {hasMoreMessages && (
              <Box sx={{ display: "flex", justifyContent: "center", py: 1 }}>
                {isLoadingOlder ? (
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      backgroundColor: "rgba(255, 255, 255, 0.85)",
                      px: 2,
                      py: 0.5,
                      borderRadius: "14px",
                    }}
                  >
                    <CircularProgress size={15} sx={{ color: "#084e8a" }} />
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 600, color: "#475569" }}
                    >
                      Loading earlier messages...
                    </Typography>
                  </Box>
                ) : (
                  <Button
                    variant="text"
                    size="small"
                    onClick={handleLoadOlderMessages}
                    sx={{
                      textTransform: "none",
                      fontSize: "11px",
                      fontWeight: 600,
                      color: "#084e8a",
                      backgroundColor: "rgba(255, 255, 255, 0.85)",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.08)",
                      borderRadius: "14px",
                      px: 2,
                      py: 0.25,
                      "&:hover": { backgroundColor: "#ffffff" },
                    }}
                  >
                    Load earlier messages
                  </Button>
                )}
              </Box>
            )}

            {messagesLoading ? (
              <Box
                sx={{
                  py: 6,
                  display: "flex",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <CircularProgress size={32} sx={{ color: "#084e8a" }} />
              </Box>
            ) : messages.length === 0 ? (
              <Box sx={{ py: 8, textAlign: "center" }}>
                <div
                  style={{
                    width: "60px",
                    height: "60px",
                    borderRadius: "50%",
                    backgroundColor: "#e0f2fe",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    margin: "0 auto 12px auto",
                  }}
                >
                  <ForumIcon sx={{ color: "#084e8a", fontSize: 32 }} />
                </div>
                <Typography
                  variant="body1"
                  sx={{ fontWeight: 600, color: "#1e293b" }}
                >
                  No messages yet with{" "}
                  {selectedContact.fullName || `@${selectedContact.userName}`}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Send a message or attachment below to start the conversation!
                </Typography>
              </Box>
            ) : (
              renderMessagesWithDateDividers()
            )}
            <div ref={messagesEndRef} />
          </div>

          {selectedFile && (
            <div className="chat-file-preview-strip">
              <div className="chat-preview-item">
                {filePreviewUrl ? (
                  <img
                    src={filePreviewUrl}
                    alt="preview"
                    className="chat-preview-thumb"
                  />
                ) : (
                  <DescriptionIcon sx={{ fontSize: 36, color: "#084e8a" }} />
                )}
                <div>
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    {selectedFile.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {(selectedFile.size / 1024).toFixed(1)} KB &bull; Ready to
                    send
                  </Typography>
                </div>
              </div>

              <IconButton size="small" onClick={handleClearSelectedFile}>
                <CloseIcon fontSize="small" />
              </IconButton>
            </div>
          )}

          {showEmojiPicker && (
            <div className="chat-emoji-popover">
              <EmojiPicker
                onEmojiClick={handleEmojiClick}
                autoFocusSearch={false}
                width={320}
                height={380}
                previewConfig={{ showPreview: false }}
              />
            </div>
          )}

          <form onSubmit={handleSendMessage} className="chat-input-bar">
            <Tooltip title={showEmojiPicker ? "Close Emojis" : "Add Emoji"}>
              <IconButton
                type="button"
                onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                sx={{ color: showEmojiPicker ? "#084e8a" : "#64748b" }}
              >
                <InsertEmoticonIcon />
              </IconButton>
            </Tooltip>

            <input
              type="file"
              ref={fileInputRef}
              style={{ display: "none" }}
              onChange={handleFileChange}
              accept="image/*,.pdf,.doc,.docx,.xls,.xlsx,.txt"
            />
            <Tooltip title="Attach File / Photo">
              <IconButton
                type="button"
                onClick={() => fileInputRef.current?.click()}
                sx={{ color: "#64748b" }}
              >
                <AttachFileIcon />
              </IconButton>
            </Tooltip>

            <TextField
              placeholder="Type a message (Enter to send)..."
              variant="outlined"
              size="small"
              fullWidth
              multiline
              maxRows={4}
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              className="chat-input-field"
            />

            <IconButton
              type="submit"
              className="chat-send-btn"
              disabled={
                isUploadingFile || (!inputMessage.trim() && !selectedFile)
              }
            >
              {isUploadingFile ? (
                <CircularProgress size={18} sx={{ color: "#ffffff" }} />
              ) : (
                <SendIcon />
              )}
            </IconButton>
          </form>
        </div>
      ) : (
        <div className="chat-placeholder-view">
          <div className="chat-placeholder-icon-wrap">
            <ForumIcon sx={{ fontSize: 48 }} />
          </div>
          <Typography
            variant="h5"
            sx={{ fontWeight: 700, color: "#0f172a", mb: 1 }}
          >
            SBG Officer Live Chat
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ maxWidth: 440, mb: 3 }}
          >
            Select an admin from the list on the left to start chatting in
            real-time. Share messages, attachments, documents, and emojis
            seamlessly.
          </Typography>

          <Box
            sx={{
              display: "flex",
              gap: 1.5,
              flexWrap: "wrap",
              justifyContent: "center",
            }}
          >
            <Chip
              icon={<ShieldIcon sx={{ fontSize: "16px !important" }} />}
              label="Direct Real-Time Messaging"
              variant="outlined"
            />
            <Chip
              icon={<ImageIcon sx={{ fontSize: "16px !important" }} />}
              label="Photo & Document Sharing"
              variant="outlined"
            />
            <Chip
              icon={<DoneAllIcon sx={{ fontSize: "16px !important" }} />}
              label="Instant Read Receipts"
              variant="outlined"
            />
          </Box>
        </div>
      )}

      {/* Lightbox Modal for Full Image View */}
      <Dialog
        open={Boolean(lightboxImage)}
        onClose={() => setLightboxImage(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <span>Image Attachment</span>
          <IconButton size="small" onClick={() => setLightboxImage(null)}>
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent
          sx={{ p: 2, textAlign: "center", backgroundColor: "#000" }}
        >
          {lightboxImage && (
            <img
              src={lightboxImage}
              alt="Attachment Full View"
              className="chat-lightbox-img"
            />
          )}
        </DialogContent>
      </Dialog>

      {/* In-App PDF Preview Dialog */}
      <Dialog
        open={Boolean(previewDoc)}
        onClose={() => setPreviewDoc(null)}
        maxWidth="lg"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "14px",
            backgroundColor: "#ffffff",
            overflow: "hidden",
            boxShadow: "0 24px 48px rgba(0,0,0,0.22)",
          },
        }}
      >
        <Box
          sx={{
            p: 2,
            px: 2.5,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            borderBottom: "1px solid #e2e8f0",
            backgroundColor: "#f8fafc",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              minWidth: 0,
              pr: 2,
            }}
          >
            <PictureAsPdfIcon sx={{ color: "#dc2626", fontSize: 28 }} />
            <Typography
              variant="subtitle1"
              sx={{ fontWeight: 700, color: "#0f172a" }}
              noWrap
            >
              {previewDoc?.title || "PDF Preview"}
            </Typography>
          </Box>

          <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
            {previewDoc?.url && (
              <>
                <Button
                  component="a"
                  href={previewDoc.url}
                  download={previewDoc.title || true}
                  target="_blank"
                  rel="noopener noreferrer"
                  variant="contained"
                  size="small"
                  startIcon={
                    <DownloadIcon
                      fontSize="small"
                      sx={{ color: "#ffffff !important" }}
                    />
                  }
                  sx={{
                    color: "#ffffff",
                    backgroundColor: "#084e8a",
                    "&:hover": { backgroundColor: "#063c6b" },
                    textTransform: "none",
                    fontWeight: 600,
                    borderRadius: "6px",
                    "& .MuiSvgIcon-root": { color: "#ffffff !important" },
                  }}
                >
                  Download
                </Button>
                <Tooltip title="Open in New Tab">
                  <IconButton
                    size="small"
                    component="a"
                    href={previewDoc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    sx={{ color: "#475569" }}
                  >
                    <OpenInNewIcon fontSize="small" />
                  </IconButton>
                </Tooltip>
              </>
            )}
            <IconButton
              size="small"
              onClick={() => setPreviewDoc(null)}
              sx={{ color: "#64748b", "&:hover": { color: "#0f172a" } }}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </Box>

        <Box
          sx={{
            width: "100%",
            height: "78vh",
            backgroundColor: "#525659",
            overflow: "hidden",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {previewDoc?.url ? (
            <iframe
              src={`${previewDoc.url}#toolbar=1`}
              title={previewDoc.title || "PDF Preview"}
              style={{
                width: "100%",
                height: "100%",
                border: "none",
              }}
            />
          ) : (
            <Typography variant="body2" color="#fff">
              Unable to load PDF preview.
            </Typography>
          )}
        </Box>
      </Dialog>
    </div>
  );
};

export default OfficerChat;
