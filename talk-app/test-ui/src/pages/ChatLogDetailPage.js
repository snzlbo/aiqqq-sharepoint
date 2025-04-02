import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getChatLogsByConversationId } from "../backend/database/chatlog.ts";

function ChatLogDetailPage() {
  const { conversationId } = useParams();
  const [messages, setMessages] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    getChatLogsByConversationId(conversationId).then(setMessages);
  }, [conversationId]);

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={() => navigate(-1)}>⬅️ Back</button>
      <h2>Conversation: {conversationId}</h2>
      {messages.map((msg) => (
        <div key={msg.id} style={{ marginBottom: "10px" }}>
          <strong>{msg.role}:</strong> {msg.content}
          <br />
          <small>{new Date(msg.created_at).toLocaleString()}</small>
        </div>
      ))}
    </div>
  );
}

export default ChatLogDetailPage;