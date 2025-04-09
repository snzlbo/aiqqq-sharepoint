'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { answer } from '../backend/utils/chatApi.ts'
import { getPersonaById } from '../backend/database/persona.ts'
import { createChatLog } from '../backend/database/chatlog.ts'
import { v4 as uuidv4 } from 'uuid'

function ChatPage() {
  const { id } = useParams()
  const [loading, setIsLoading] = useState(false)
  const [messages, setMessages] = useState([])
  const [persona, setPersona] = useState({})
  const [input, setInput] = useState('')
  const [isStreaming, setIsStreaming] = useState(false)
  const navigate = useNavigate()
  const [conversationId, setConversationId] = useState()
  const [language, setLanguage] = useState('en')
  const messagesEndRef = useRef(null)
  const abortControllerRef = useRef(null)

  useEffect(() => {
    setIsLoading(true)

    getPersonaById(Number(id))
      .then((persona) => {
        return setPersona(persona)
      })
      .finally(() => setIsLoading(false))

    const storedConversationId = sessionStorage.getItem(`conversation_${id}`)
    if (storedConversationId) {
      setConversationId(storedConversationId)
    } else {
      sessionStorage.setItem(`conversation_${id}`, uuidv4().slice(0, 7))
      setConversationId(uuidv4().slice(0, 7))
    }

    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort()
      }
    }
  }, [id])

  // Auto-scroll to bottom when messages change
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleLanguageChange = (e) => {
    const newLanguage = e.target.value
    setLanguage(newLanguage)
    console.log('Language changed to:', newLanguage)
  }

  const stopStreaming = () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort()
      abortControllerRef.current = null
      setIsStreaming(false)
    }
  }

  const sendChat = async () => {
    if (!input.trim() || isStreaming) return

    abortControllerRef.current = new AbortController()

    setMessages((prevMessages) => [
      ...prevMessages,
      { role: 'user', content: input },
    ])

    setMessages((prevMessages) => [
      ...prevMessages,
      { role: 'assistant', content: '' },
    ])

    setIsStreaming(true)

    try {
      const stream = await answer(language, conversationId, input, Number(id))
      let fullResponse = ''

      for await (const chunk of stream) {
        if (abortControllerRef.current?.signal.aborted) {
          break
        }

        const updatedResponse = fullResponse + chunk
        fullResponse = updatedResponse

        setMessages((prevMessages) => {
          const updatedMessages = [...prevMessages]
          updatedMessages[updatedMessages.length - 1] = {
            role: 'assistant',
            content: updatedResponse,
          }
          return updatedMessages
        })
      }

      // Only save to database if not aborted
      if (!abortControllerRef.current?.signal.aborted) {
        // Save the complete response to the database
        await createChatLog({
          persona_id: Number(id),
          conversation_id: conversationId,
          content: fullResponse,
          prompt: input,
          role: 'assistant',
          model: 'gpt-4o',
        })
      }
    } catch (error) {
      // Only show error if not aborted
      if (!abortControllerRef.current?.signal.aborted) {
        console.error('Error in fetching chat answer:', error)
        // Update the placeholder message to show the error
        setMessages((prevMessages) => {
          const updatedMessages = [...prevMessages]
          updatedMessages[updatedMessages.length - 1] = {
            role: 'assistant',
            content: 'Sorry, there was an error generating a response.',
          }
          return updatedMessages
        })
      }
    } finally {
      setIsStreaming(false)
      setInput('')
      abortControllerRef.current = null
    }
  }

  return (
    <>
      {loading && <>Loading...</>}
      <div
        style={{
          minHeight: 'calc(100vh - 40px)',
          padding: '20px',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            flexDirection: 'row',
            gap: '8px',
          }}
        >
          <button
            onClick={() => window.history.back()}
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              backgroundColor: '#007bff',
              color: '#fff',
              height: '40px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            ⬅️ Back
          </button>
          <h1>Chat with Persona {persona?.name ?? id}</h1>
          <button
            style={{
              padding: '8px 12px',
              borderRadius: '8px',
              borderColor: '#007bff',
              height: '40px',
              cursor: 'pointer',
            }}
            onClick={() => navigate(`/chatlogs/${persona.id}`)}
          >
            📜 Chat Logs
          </button>
          <select
            value={language}
            onChange={handleLanguageChange}
            style={{ marginLeft: 'auto' }}
          >
            <option value="en">English</option>
            <option value="ja">Japanese</option>
          </select>
        </div>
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
          {messages.length === 0 && (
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
              {index === messages.length - 1 &&
                message.role === 'assistant' &&
                isStreaming && <span className="cursor-blink">|</span>}
            </div>
          ))}
          <div ref={messagesEndRef} />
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
              borderRadius: '8px',
              border: '1px solid #ccc',
            }}
            disabled={isStreaming}
          />
          {isStreaming ? (
            <button
              onClick={stopStreaming}
              style={{
                padding: '12px 8px',
                borderRadius: '8px',
                backgroundColor: '#dc3545',
                color: 'white',
              }}
            >
              Stop
            </button>
          ) : (
            <button
              onClick={sendChat}
              style={{
                padding: '12px 8px',
                borderRadius: '8px',
              }}
            >
              Send
            </button>
          )}
        </div>
      </div>
      <style jsx>{`
        .cursor-blink {
          animation: blink 1s step-end infinite;
        }

        @keyframes blink {
          from,
          to {
            opacity: 1;
          }
          50% {
            opacity: 0;
          }
        }
      `}</style>
    </>
  )
}

export default ChatPage
