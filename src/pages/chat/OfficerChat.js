import React, { useState, useEffect, useRef } from "react";
import {
    TextField,
    IconButton,
    Avatar,
    CircularProgress,
    InputAdornment,
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import InsertEmoticonIcon from "@mui/icons-material/InsertEmoticon";
import EmojiPicker from "emoji-picker-react";
import io from "socket.io-client";
import moment from "moment";
import DataService from "../../services/data.service";
import "./OfficerChat.css";

const SOCKET_SERVER_URL = "https://sbgbackend.ingenioushitech.site/";
const ADMIN_ID = "66c46fc68451a4160d829af4"; // Correct Admin ID provided by user

const OfficerChat = () => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [showPicker, setShowPicker] = useState(false);
    const [socketConnected, setSocketConnected] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [loadingHistory, setLoadingHistory] = useState(false);

    const socketRef = useRef();
    const messagesEndRef = useRef(null);

    // Initial Setup
    useEffect(() => {
        // Extract User Info
        let user = null;
        try {
            const userStr = localStorage.getItem("user");
            const userIdStr = localStorage.getItem("userId");
            if (userStr) {
                user = JSON.parse(userStr);
                let uid = userIdStr;
                try { uid = JSON.parse(userIdStr); } catch (e) { uid = userIdStr; }
                const finalUser = { ...user, id: uid || user._id || user.id };
                setCurrentUser(finalUser);
                user = finalUser; // for closure
            }
        } catch (err) {
            console.error("Error reading user from localStorage:", err);
        }

        // Socket Connection (Mirrored from AdminChat.js)
        socketRef.current = io(SOCKET_SERVER_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
        });

        socketRef.current.on("connect", () => {
            console.log("🔌 Officer Socket Connected:", socketRef.current.id);
            setSocketConnected(true);

            const currentId = user?.id || user?._id;
            if (currentId) {
                console.log("📤 Officer joining with ID:", currentId);
                // Updated registration event name as per backend corrections
                socketRef.current.emit("officer-chat-join", currentId);
            }
        });

        socketRef.current.on("disconnect", () => {
            console.log("❌ Officer Socket Disconnected");
            setSocketConnected(false);
        });

        // Listen for incoming messages
        socketRef.current.on("receive-admin-message", (payload) => {
            console.log("📩 Officer RECEIVED admin message (Specific Event):", payload);
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);
        });

        // Fallback for generic receive-message
        socketRef.current.on("receive-message", (payload) => {
            console.log("📩 Officer RECEIVED message (Generic Event):", payload);
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);
        });

        // Catch-all for extreme debugging
        socketRef.current.onAny((event, ...args) => {
            console.warn(`📡 [EVENT_DEBUG] Received "${event}":`, args);
        });

        // Fetch History
        if (user) {
            fetchChatHistory(user.id);
        }

        return () => {
            if (socketRef.current) socketRef.current.disconnect();
        };
    }, []);

    // Scroll to bottom on many messages
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    const fetchChatHistory = async (officerId) => {
        setLoadingHistory(true);
        try {
            console.log("📜 Fetching history for:", officerId, "with Admin:", ADMIN_ID);
            const res = await DataService.getChatHistory(ADMIN_ID, officerId);
            if (res.data) {
                setMessages(res.data.messages || res.data || []);
            }
        } catch (err) {
            console.error("Failed to fetch chat history:", err);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleSendMessage = () => {
        if (!newMessage.trim() || !currentUser) return;

        const officerId = currentUser.id || currentUser._id;
        const payload = {
            message: newMessage,
            from: { _id: officerId },
            to: { _id: ADMIN_ID },
            createdAt: new Date().toISOString()
        };

        console.log("📤 Officer sending message to Admin:", payload);

        // Emit socket event (Exact name from user screenshot)
        socketRef.current.emit("officer-send-message", {
            adminId: ADMIN_ID,
            officerId: officerId,
            message: newMessage
        });

        // Optimistic UI update
        setMessages((prev) => [...prev, payload]);
        setNewMessage("");
        setShowPicker(false);
    };

    const handleKeyDown = (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const onEmojiClick = (emojiObject) => {
        setNewMessage((prev) => prev + emojiObject.emoji);
        // Do not close picker immediately for better UX
    };

    const getMsgId = (field) => {
        if (!field) return null;
        if (typeof field === 'string') return field;
        return field._id || field.id;
    };

    return (
        <div className="chat-window" style={{
            height: 'calc(100vh - 80px)',
            display: 'flex',
            flexDirection: 'column',
            backgroundImage: 'url("https://user-images.githubusercontent.com/15075759/28719144-86dc0f70-73b1-11e7-911d-60d70fcded21.png")',
            backgroundColor: '#efe7dd'
        }}>
            {/* Header (Mirrored from AdminChat.js) */}
            <div className="chat-header" style={{ padding: '10px 16px', backgroundColor: '#f0f2f5', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center', zIndex: 10 }}>
                <Avatar sx={{ mr: 2 }}>A</Avatar>
                <div>
                    <h6 className="mb-0">SBG Admin</h6>
                    <small className="text-muted">
                        {socketConnected ? <span className="text-success">● Online</span> : 'Offline'}
                    </small>
                </div>
            </div>

            {/* Messages */}
            <div className="messages-container" style={{ flex: 1, padding: '20px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {loadingHistory && (
                    <div className="text-center mt-3">
                        <CircularProgress size={24} />
                    </div>
                )}

                {!loadingHistory && messages.map((msg, index) => {
                    const fromId = getMsgId(msg.from);
                    const currentId = currentUser?.id || currentUser?._id;
                    const isMe = fromId === currentId;

                    return (
                        <div
                            key={index}
                            className={`message-bubble ${isMe ? 'outgoing' : 'incoming'}`}
                        >
                            {msg?.message}
                            <div className="message-time">
                                {moment(msg?.createdAt).fromNow()}
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area (Mirrored from AdminChat.js) */}
            <div className="chat-input-area" style={{ padding: '10px 16px', backgroundColor: '#f0f2f5', display: 'flex', alignItems: 'center', gap: '10px', position: 'relative' }}>
                {showPicker && (
                    <div style={{ position: 'absolute', bottom: '60px', left: '10px', zIndex: 100 }}>
                        <EmojiPicker onEmojiClick={onEmojiClick} />
                    </div>
                )}
                <IconButton onClick={() => setShowPicker(!showPicker)}>
                    <InsertEmoticonIcon />
                </IconButton>
                <TextField
                    fullWidth
                    placeholder="Type a message"
                    variant="outlined"
                    size="small"
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={handleKeyDown}
                    sx={{
                        backgroundColor: '#fff',
                        borderRadius: 1,
                        '& fieldset': { border: 'none' }
                    }}
                />
                <IconButton
                    color="primary"
                    onClick={handleSendMessage}
                    disabled={!newMessage.trim()}
                >
                    <SendIcon />
                </IconButton>
            </div>
        </div>
    );
};

export default OfficerChat;
