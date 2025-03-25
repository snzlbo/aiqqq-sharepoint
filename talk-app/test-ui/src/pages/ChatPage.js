import React, { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { getChatAnswer } from '../backend/utils/chatApi.ts'
import { getPersonaById } from '../backend/database/persona.ts'

function ChatPage() {
  const { id } = useParams()
  const [messages, setMessages] = useState([])
  const [persona, setPersona] = useState({})
  const [input, setInput] = useState('')

  useEffect(() => {
    getPersonaById(id).then((persona) => {
      console.log('🚀 ~ getPersonaById ~ persona:', persona)
      setPersona(persona)
    })
  }, [id])

  const sendChat = async () => {
    if (!input.trim()) return

    setMessages((prevMessages) => [
      ...prevMessages,
      { role: 'user', content: input },
    ])

    try {
      const response = await getChatAnswer(input)
      setMessages((prevMessages) => [
        ...prevMessages,
        { role: 'assistant', content: response },
      ])
    } catch (error) {
      console.error('Error in fetching chat answer:', error)
    }

    setInput('')
  }

  return (
    <div
      style={{
        minHeight: 'calc(100vh - 40px)',
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <h1>Chat with Persona {persona?.name ?? id}</h1>
      <div
        style={{
          padding: '20px',
          border: '1px solid #ccc',
          borderRadius: '8px',
          overflowY: 'auto',
          marginBottom: '16px',
          flex: 1,
          height: '100%',
        }}
      >
        {messages && messages.length === 0 && (
          <div style={{ textAlign: 'center', color: '#999' }}>
            Start chatting with the persona
          </div>
        )}
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              textAlign: message.role === 'user' ? 'right' : 'left',
              margin: '12px 0',
            }}
          >
            <strong>{message.role === 'user' ? 'You' : 'Assistant'}:</strong>{' '}
            {message.content}
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', flexDirection: 'row', gap: '16px' }}>
        <input
          type="text"
          placeholder='Type "hi" to start the conversation'
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && sendChat()}
          style={{
            width: 'calc(100% - 22px)',
            height: '100%',
            padding: '12px 8px',
            borderRadius: '4px',
            border: '1px solid #ccc',
          }}
        />
        <button
          onClick={sendChat}
          style={{ padding: '12px 8px', borderRadius: '4px' }}
        >
          Send
        </button>
      </div>
    </div>
  )
}

export default ChatPage
