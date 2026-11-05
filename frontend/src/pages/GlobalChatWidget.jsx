import React, { useEffect, useState, useRef } from "react";
import API from "../services/api";


export default function GlobalChatWidget() {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState([]);
    const [hasUnread, setHasUnread] = useState("");
    const lastMessageCountRef = useRef(0);
    // const messagesEndRef = useRef(null);
    const currentUsername = localStorage.getItem("username") || "";

    const fetchMessages = async () => {
        try {
            const response = await API.get("projects/messages/");
            const data = response.data;

            if (data.length > lastMessageCountRef.current && lastMessageCountRef.current !== 0){
                setHasUnread(true);
            }

            lastMessageCountRef.current = data.length;
            setMessages(data);
        } catch (err) {
            console.error("Error fetching global messages:", err);
        }
    };

    useEffect(() => {
        fetchMessages();
        const interval = setInterval(fetchMessages, 4000);
        return () => clearInterval(interval);
    }, []);

    //useEffect(() => {
        //if (isOpen) {
            //messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
        //}
    //}, [messages, isOpen]);

    const toggleChat = () => {
        setIsOpen(!isOpen);
        if (!isOpen) {
            setHasUnread(false);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!newMessage.trim()) return;

        try {
            await API.post("projects/messages/", { text: newMessage });
            setNewMessage("");
            fetchMessages();
        }   catch (err) {
            console.error("Error sending message:", err);
        }
    };

    return (
        <div style={{ position: "fixed", bottom: "40px", right: "25px", zIndex: 1000, fontFamily: "Segoe UI, sans-serif" }}>
            {isOpen && (
                <div
                    style={{
                        width: "340px",
                        height: "450px",
                        backgroundColor: "#ffffff",
                        borderRadius: "14px",
                        boxShadow: "0 10px 25px rgba(0,0,0,0.15)",
                        border: "1px solid #e2e8f0",
                        display: "flex",
                        flexDirection: "column",
                        marginBottom: "15px",
                        overflow: "hidden"
                    }}
                >
                    <div style={{ backgroundColor: "#2563eb", color: "#fff", padding: "14px 16px", display: "flex", justifyContent: "space-between", alignItems: "center"}}>
                        <div style={{ fontWeight: "bold", fontSize: "15px"}}>💬 Team Global Chat</div>
                        <button
                            onClick={toggleChat}
                            style={{ background: "none", border: "none", color:"#fff", fontSize: "18px", cursor: "pointer", opacity: 0.8}}
                        >
                            ✖️
                        </button>
                    </div>

                    <div style={{ flex: 1, padding: "12px", overflowY: "auto", backgroundColor: "#f8fafc", display: "flex", flexDirection: "column", gap: "10px"}}>
                        {messages.length > 0 ? (
                            messages.map((msg) => {
                                const isMe = msg.sender_username === currentUsername;
                                return (
                                <div
                                    key={msg.id}
                                    style={{
                                        backgroundColor: "#ffffff",
                                        padding: "8px, 12px",
                                        borderRadius: "8px",
                                        border: "1px solid #e2e8f0",
                                        boxShadow: "0 1px 2px rgba(0,0,0,0.03)",
                                        maxWidth: "85%",
                                        alignSelf: isMe ? "flex-end" : "flex-start",
                                        textAlign: isMe ? "right" : "left"
                                    }}
                                >
                                    <div style={{ display: "flex", justifyContent: "space-between", gap: "10px", fontSize: "11px", color: "#64748b", marginBottom: "4px", flexDirection: isMe ? "row-reverse" : "row" }}>
                                        <strong style={{ color: isMe ? "#dc2626" : "#2563eb" }}>
                                            {msg.sender_username}
                                        </strong>
                                        <span>{new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                                    </div>
                                    <p style={{ margin: 0, fontSize: "13px", color: "#1e293b", wordBreak: "break-word" }}>{msg.text}</p>
                                </div>
                            );
                        })
                        )   :   (
                            <div style={{ textAlign: "center", color: "#94a3b8", fontSize: "13px", marginTop: "40px"}}>
                                No messages yet. Start the conversation!
                            </div>
                        )}
                    </div>

                    <form onSubmit={handleSendMessage} style={{ padding: "10px", borderTop: "1px solid #e2e8f0", backgroundColor: "#fff", display: "flex", gap: "8px"}}>
                        <input
                            type="text"
                            placeholder="Type a message ..."
                            value={newMessage}
                            onChange={(e) => setNewMessage(e.target.value)}
                            style={{
                                flex: 1,
                                padding: "8px 12px",
                                borderRadius: "20px",
                                border: "1px solid #cbd5e1",
                                fontSize: "13px",
                                outline: "none"
                            }}
                        />
                        <button
                            type="submit"
                            style={{
                                backgroundColor: "#2563eb",
                                color: "#fff",
                                border: "none",
                                borderRadius: "50%",
                                width: "35px",
                                height: "35px",
                                cursor: "pointer",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                                fontSize: "14px"
                            }}
                        >
                            ➡️
                        </button>
                    </form>
                </div>
            )}
            <button
                onClick={toggleChat}
                style={{
                    position: "relative",
                    width: "55px",
                    height: "55px",
                    borderRadius: "50%",
                    backgroundColor: "#2563eb",
                    color: "#fff",
                    border: "none",
                    boxShadow: "0 4px 14px rgba(37, 99, 235, 0.4)",
                    cursor: "pointer",
                    fontSize: "24px",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center"
                }}
            >
                💬
                {hasUnread && !isOpen && (
                    <span
                        style={{
                            position: "absolute",
                            top: "0px",
                            right: "0px",
                            width: "16px",
                            height: "16px",
                            backgroundColor: "#ef4444",
                            fontSize: "10px",
                            fontWeight: "bold",
                            border: "2px solid #fff",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center"
                        }}
                    >
                        🔔
                    </span>
                )}
            </button>
        </div>
    );
}