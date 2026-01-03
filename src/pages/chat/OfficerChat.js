import React, { useState, useEffect, useRef } from "react";
import {
    TextField,
    IconButton,
    Avatar,
    CircularProgress,
    InputAdornment,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button
} from "@mui/material";
import SendIcon from "@mui/icons-material/Send";
import InsertEmoticonIcon from "@mui/icons-material/InsertEmoticon";
import AttachFileIcon from "@mui/icons-material/AttachFile";
import DescriptionIcon from "@mui/icons-material/Description";
import DoneAllIcon from "@mui/icons-material/DoneAll";
import DoneIcon from "@mui/icons-material/Done";
import EmojiPicker from "emoji-picker-react";
import io from "socket.io-client";
import moment from "moment";
import DataService from "../../services/data.service";
import "./OfficerChat.css";
import AuthService from "../../services/auth.service";

const SOCKET_SERVER_URL = "https://sbgbackend.ingenioushitech.site/";
const ADMIN_ID = "66c46fc68451a4160d829af4"; // Correct Admin ID provided by user

const OfficerChat = () => {
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState("");
    const [showPicker, setShowPicker] = useState(false);
    const [socketConnected, setSocketConnected] = useState(false);
    const [currentUser, setCurrentUser] = useState(null);
    const [loadingHistory, setLoadingHistory] = useState(false);
    const [selectedFile, setSelectedFile] = useState(null);
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const [unreadCount, setUnreadCount] = useState(0);

    const socketRef = useRef();
    const messagesEndRef = useRef(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        if ("Notification" in window) {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        const handleFocus = () => {
            setUnreadCount(0);
            document.title = "SBG Officer Chat"; // Reset title
        };

        window.addEventListener("focus", handleFocus);
        return () => window.removeEventListener("focus", handleFocus);
    }, []);

    useEffect(() => {
        if (unreadCount > 0) {
            document.title = `(${unreadCount}) New Message - SBG Chat`;
        } else {
            document.title = "SBG Officer Chat";
        }
    }, [unreadCount]);

    const showNotification = (title, body) => {
        if ("Notification" in window && Notification.permission === "granted" && !document.hasFocus()) {
            try {
                const notification = new Notification(title, {
                    body: body,
                    icon: "/favicon.ico"
                });
                notification.onclick = () => {
                    window.focus();
                };
            } catch (err) {
                console.error("Error showing notification:", err);
            }
        }
    };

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

        socketRef.current = io(SOCKET_SERVER_URL, {
            transports: ["websocket", "polling"],
            reconnection: true,
        });

        socketRef.current.on("connect", () => {
            setSocketConnected(true);

            const currentId = user?.id || user?._id;
            if (currentId) {
                // Updated registration event
                socketRef.current.emit("officer-chat-join", currentId);

                // Mark any pending messages as read
                socketRef.current.emit("mark-messages-read", {
                    fromUserId: ADMIN_ID,
                    toUserId: currentId
                });
            }
        });

        socketRef.current.on("disconnect", () => {
            setSocketConnected(false);
        });

        // Listen for incoming messages
        socketRef.current.on("receive-admin-message", (payload) => {
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);

            // Trigger notification
            showNotification("SBG Admin", payload.message || "Sent a message");

            // Update Unread Count if not focused
            if (!document.hasFocus()) {
                setUnreadCount(prev => prev + 1);
            }

            // Mark received message as read
            if (socketRef.current) {
                const officerId = user?.id || user?._id;
                socketRef.current.emit("mark-messages-read", {
                    fromUserId: ADMIN_ID,
                    toUserId: officerId
                });
            }
        });

        // Listen for incoming files
        // Listen for incoming files
        socketRef.current.on("receive-admin-file", (payload) => {
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);

            // Trigger notification
            showNotification("SBG Admin", "Sent a file");

            // Update Unread Count if not focused
            if (!document.hasFocus()) {
                setUnreadCount(prev => prev + 1);
            }

            // Mark received file as read
            if (socketRef.current) {
                const officerId = user?.id || user?._id;
                socketRef.current.emit("mark-messages-read", {
                    fromUserId: ADMIN_ID,
                    toUserId: officerId
                });
            }
        });

        // Listen for message read status
        socketRef.current.on("messages-read", ({ from, to }) => {
            setMessages((prev) =>
                prev.map((msg) => {
                    const msgToId = msg.to?._id || msg.to;
                    // Match msg.to (Receiver) with event.to (Receiver)
                    if (msgToId === to) {
                        return { ...msg, isRead: true };
                    }
                    return msg;
                })
            );
        });

        // Fallback for generic receive-message
        socketRef.current.on("receive-message", (payload) => {
            setMessages((prev) => [
                ...prev,
                { ...payload, createdAt: payload.createdAt || new Date().toISOString() }
            ]);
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

    const handleFileSelect = (e) => {
        const file = e.target.files[0];
        if (file) {
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
        }
    };

    const handleSendFile = async () => {
        if (!selectedFile || !currentUser) return;
        setIsUploading(true);

        const officerId = currentUser.id || currentUser._id;

        try {
            const formData = new FormData();
            formData.append("file", selectedFile);

            // 1. Upload API
            const res = await DataService.uploadChatFile(formData);
            const fileUrl = res.data?.url || res.data?.fileUrl;

            if (fileUrl) {
                const payload = {
                    file: fileUrl,  // This matches backend requirement
                    from: { _id: officerId },
                    to: { _id: ADMIN_ID },
                    createdAt: new Date().toISOString()
                };

                // 2. Socket Emit
                socketRef.current.emit("officer-send-file", {
                    officerId,
                    adminId: ADMIN_ID,
                    file: fileUrl
                });

                // Optimistic UI
                setMessages((prev) => [...prev, payload]);
                handleClosePreview();
            }
        } catch (err) {
            console.error("File upload failed:", err);
            alert("Failed to send file.");
        } finally {
            setIsUploading(false);
        }
    };

    const handleClosePreview = () => {
        setSelectedFile(null);
        setPreviewUrl(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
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

    // Helper to determine file type
    const getFileType = (fileUrlOrName) => {
        if (!fileUrlOrName) return 'unknown';
        const lower = fileUrlOrName.toLowerCase();
        if (lower.match(/\.(jpeg|jpg|gif|png|webp)$/)) return 'image';
        if (lower.match(/\.(mp4|webm|ogg|mov)$/)) return 'video';
        if (lower.match(/\.(pdf)$/)) return 'pdf';
        return 'file';
    };

    const renderMessageContent = (msg) => {
        if (msg.file) {
            const type = getFileType(msg.file);

            if (type === 'image') {
                return (
                    <div style={{ maxWidth: '200px' }}>
                        <img
                            src={msg.file}
                            alt="attachment"
                            style={{ width: '100%', borderRadius: '8px', cursor: 'pointer' }}
                            onClick={() => window.open(msg.file, '_blank')}
                        />
                    </div>
                );
            }

            if (type === 'video') {
                return (
                    <div style={{ maxWidth: '300px' }}>
                        <video controls style={{ width: '100%', borderRadius: '8px' }}>
                            <source src={msg.file} />
                            Your browser does not support the video tag.
                        </video>
                    </div>
                );
            }

            if (type === 'pdf') {
                return (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '5px', backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: '4px' }}>
                        <DescriptionIcon sx={{ color: '#E15759', fontSize: 40 }} />
                        <div>
                            <div style={{ fontWeight: 500, fontSize: '13px' }}>Document.pdf</div>
                            <a href={msg.file} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline', fontSize: '12px' }}>
                                View PDF
                            </a>
                        </div>
                    </div>
                );
            }

            return (
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <DescriptionIcon />
                    <a href={msg.file} target="_blank" rel="noopener noreferrer" style={{ color: 'inherit', textDecoration: 'underline' }}>
                        Download File
                    </a>
                </div>
            );
        }
        return msg.message;
    };

    const renderPreview = () => {
        if (!selectedFile) return null;

        if (selectedFile.type.startsWith('image/')) {
            return <img src={previewUrl} alt="Preview" style={{ width: '100%', borderRadius: '8px', objectFit: 'contain', maxHeight: '300px' }} />;
        }

        if (selectedFile.type.startsWith('video/')) {
            return (
                <video controls style={{ width: '100%', borderRadius: '8px', maxHeight: '300px' }}>
                    <source src={previewUrl} />
                </video>
            );
        }

        if (selectedFile.type === 'application/pdf') {
            return (
                <div className="text-center p-4" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px dashed #ccc' }}>
                    <DescriptionIcon sx={{ fontSize: 60, color: '#E15759', mb: 1 }} />
                    <p className="mb-0 font-weight-bold">{selectedFile.name}</p>
                    <small className="text-muted">PDF Document</small>
                </div>
            );
        }

        return (
            <div className="text-center p-4" style={{ backgroundColor: '#f8f9fa', borderRadius: '8px', border: '1px dashed #ccc' }}>
                <DescriptionIcon sx={{ fontSize: 60, color: '#6c757d', mb: 1 }} />
                <p className="mb-0">{selectedFile.name}</p>
            </div>
        );
    };

    return (
        <div className="chat-window" style={{
            height: 'calc(100vh - 150px)',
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
                            {renderMessageContent(msg)}
                            <div className="message-meta d-flex justify-content-end align-items-center gap-1" style={{ marginTop: '4px' }}>
                                <div className="message-time" style={{ fontSize: '10px', color: '#999' }}>
                                    {moment(msg?.createdAt).fromNow()}
                                </div>
                                {isMe && (
                                    msg.isRead ?
                                        <DoneAllIcon sx={{ fontSize: 16, color: '#34b7f1' }} /> :
                                        <DoneAllIcon sx={{ fontSize: 16, color: 'grey' }} />
                                )}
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

                <input
                    type="file"
                    hidden
                    ref={fileInputRef}
                    onChange={handleFileSelect}
                />
                <IconButton onClick={() => fileInputRef.current?.click()}>
                    <AttachFileIcon />
                </IconButton>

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

            {/* File Preview Modal */}
            <Dialog
                open={!!selectedFile}
                onClose={handleClosePreview}
                maxWidth="sm"
                fullWidth
                PaperProps={{
                    style: { width: '500px', maxWidth: '95%' }
                }}
            >
                <DialogTitle>Send File</DialogTitle>
                <DialogContent dividers>
                    {renderPreview()}
                </DialogContent>
                <DialogActions>
                    <Button onClick={handleClosePreview}>Cancel</Button>
                    <Button onClick={handleSendFile} disabled={isUploading} variant="contained">
                        {isUploading ? <CircularProgress size={24} /> : "Send"}
                    </Button>
                </DialogActions>
            </Dialog>
        </div>
    );
};

export default OfficerChat;
