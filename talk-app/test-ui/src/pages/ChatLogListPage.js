import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getChatLogsByPersonaId } from '../backend/database/chatlog.ts'

function ChatLogListPage() {
  const { id } = useParams()
  const [logs, setLogs] = useState({})
  const navigate = useNavigate()

  useEffect(() => {
    const personaId = Number(id)
    getChatLogsByPersonaId(personaId).then(setLogs)
  }, [id])

  return (
    <div style={{ padding: '20px' }}>
      <button onClick={() => navigate(-1)}>⬅️ Back</button>
      <h2>Chat Logs</h2>
      {Object.entries(logs).map(([conversationId, messages]) => {
        const latestMessage = messages[messages.length - 1]
        return (
          <div
            key={conversationId}
            onClick={() => navigate(`/chatlog/${conversationId}`)}
            style={{
              cursor: 'pointer',
              border: '1px solid #ccc',
              padding: '10px',
            }}
          >
            <h3>🗨️ Conversation {conversationId}</h3>
            <p>
              <strong>{latestMessage.role}:</strong> {latestMessage.content}
            </p>
          </div>
        )
      })}
    </div>
  )
}

export default ChatLogListPage
