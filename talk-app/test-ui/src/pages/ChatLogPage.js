import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getChatLogsByPersonaId } from "../backend/database/chatlog.ts";

function ChatLogPage() {
  const [logs, setLogs] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    const personaId = Number(2); // TODO: Get dynamically
    getChatLogsByPersonaId(personaId).then((data) => {
      console.log("Fetched logs:", data); // Debugging
      setLogs(data);
    });
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <button onClick={() => navigate(-1)} style={{ marginBottom: "10px" }}>
        ⬅️ Back
      </button>
      <h2>Chat Logs</h2>
      <p>Your last conversations with this chatbot</p>

      {Object.keys(logs).length === 0 ? (
        <p>No chat logs found.</p>
      ) : (
        Object.entries(logs).map(([conversationId, messages]) => {
          if (!Array.isArray(messages) || messages.length === 0) {
            return null; // Skip if no messages
          }

          const latestMessage = messages[messages.length - 1]; // Get latest message

          return (
            <div
              key={conversationId}
              onClick={() => navigate(`/chatlog/${conversationId}`)}
              style={{
                cursor: "pointer",
                border: "1px solid #ccc",
                padding: "10px",
                marginBottom: "10px",
                borderRadius: "5px",
                backgroundColor: "#f9f9f9",
              }}
            >
              <h3>🗨️ Conversation {conversationId}</h3>
              <p>
                <strong>{latestMessage.role}:</strong> {latestMessage.content}
              </p>
            </div>
          );
        })
      )}
    </div>
  );
}

export default ChatLogPage;
