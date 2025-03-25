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
  }, [])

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
    <div style={{ padding: '20px' }}>
      <h1>Chat with Persona {persona?.name ?? id}</h1>
      <div
        style={{
          border: '1px solid #ccc',
          borderRadius: '5px',
          padding: '10px',
          maxHeight: '400px',
          overflowY: 'auto',
          marginBottom: '10px',
        }}
      >
        {messages.map((message, index) => (
          <div
            key={index}
            style={{
              textAlign: message.role === 'user' ? 'right' : 'left',
              margin: '10px 0',
            }}
          >
            <strong>{message.role === 'user' ? 'You' : 'Assistant'}:</strong>{' '}
            {message.content}
          </div>
        ))}
      </div>
      <input
        type="text"
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && sendChat()}
        style={{
          width: 'calc(100% - 22px)',
          padding: '10px',
          borderRadius: '5px',
          border: '1px solid #ccc',
          marginBottom: '10px',
        }}
      />
      <button
        onClick={sendChat}
        style={{ padding: '10px', borderRadius: '5px' }}
      >
        Send
      </button>
    </div>
  )
}

export default ChatPage
