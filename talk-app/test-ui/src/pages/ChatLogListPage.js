import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getChatLogsByPersonaId } from "../backend/database/chatlog.ts";

function ChatLogListPage() {
  const [logs, setLogs] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const personaId = Number(2); // TODO: Get dynamically
    getChatLogsByPersonaId(personaId).then(setLogs);
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={() => navigate(-1)}>⬅️ Back</button>
      <h2>Chat Logs</h2>
      {Object.entries(logs).map(([conversationId, messages]) => {
        const latestMessage = messages[messages.length - 1];
        return (
          <div
            key={conversationId}
            onClick={() => navigate(`/chatlog/${conversationId}`)}
            style={{ cursor: "pointer", border: "1px solid #ccc", padding: "10px" }}
          >
            <h3>🗨️ Conversation {conversationId}</h3>
            <p><strong>{latestMessage.role}:</strong> {latestMessage.content}</p>
          </div>
        );
      })}
    </div>
  );
}

export default ChatLogListPage;