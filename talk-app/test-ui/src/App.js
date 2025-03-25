import './App.css'
import { useEffect, useState } from 'react'
import {
  createPersona,
  deletePersona,
  getPersonaById,
  updatePersona,
  listPersonas,
} from './backend/database/persona.ts'

function App() {
  const [isLoading, setIsLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')
  const [personas, setPersonas] = useState([])

  const getPersona = async (id) => {
    const res = await getPersonaById(id)
    return res
  }
  const deletePersona = async (id) => {
    await deletePersona(id)
  }
  const updatePersona = async (id) => {
    await updatePersona(id)
  }

  const handleCreate = async () => {
    await createPersona({
      name: 'John Doe',
      other_description: 'A description of John Doe',
    })
  }

  useEffect(() => {
    const fetchData = async () => {
      const res = await listPersonas()
      console.log('🚀 ~ fetchData ~ res:', res)
      setPersonas(res)
    }
    fetchData()
  }, [])

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '2rem',
      }}
    >
      <form
        onSubmit={handleCreate}
        style={{
          padding: '16px 8px',
          gridColumn: '1',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
        }}
      >
        <button
          type="submit"
          disabled={isLoading}
          style={{
            padding: '12px',
            fontSize: '16px',
            backgroundColor: isLoading ? '#ccc' : '#007bff',
            color: 'white',
            border: 'none',
            borderRadius: '4px',
            cursor: isLoading ? 'not-allowed' : 'pointer',
          }}
        >
          {isLoading ? 'Generating...' : 'Create Persona'}
        </button>
      </form>

      {personas.length > 0 && (
        <div
          style={{
            gridColumn: '2 / 4',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Status and Error Messages */}
          {status && (
            <div
              style={{
                padding: '15px',
                marginBottom: '20px',
                backgroundColor: '#e3f2fd',
                borderRadius: '4px',
                color: '#1565c0',
              }}
            >
              {status}
            </div>
          )}

          {error && (
            <div
              style={{
                padding: '15px',
                marginBottom: '20px',
                backgroundColor: '#ffebee',
                borderRadius: '4px',
                color: '#c62828',
              }}
            >
              {error}
            </div>
          )}
          <h2 style={{ marginBottom: '20px' }}>List of Personas</h2>
          <div
            style={{
              display: 'grid',
              gap: '20px',
              gridTemplateColumns: 'repeat(3, 1fr)',
              width: '100%',
            }}
          >
            {personas.map((persona, index) => (
              <div
                key={index}
                style={{
                  padding: '20px',
                  border: '1px solid #ddd',
                  borderRadius: '8px',
                  backgroundColor: '#f8f9fa',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '15px',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                >
                  <h3 style={{ margin: 0, fontSize: '1.2em' }}>
                    {persona.name}
                  </h3>
                  <span
                    style={{
                      padding: '4px 8px',
                      backgroundColor: '#e3f2fd',
                      borderRadius: '4px',
                      fontSize: '0.9em',
                      color: '#1565c0',
                    }}
                  >
                    Score: {persona.score}
                  </span>
                </div>

                <p style={{ margin: 0, color: '#666' }}>
                  <strong>Description:</strong> {persona.description}
                </p>

                <div
                  style={{
                    backgroundColor: '#fff',
                    padding: '10px',
                    borderRadius: '4px',
                    border: '1px solid #eee',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                    }}
                  >
                    <strong>Idea Prompt:</strong>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(persona.idea_prompt)
                        setStatus('Idea prompt copied to clipboard!')
                        setTimeout(() => setStatus(''), 2000)
                      }}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#e3f2fd',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        color: '#1565c0',
                      }}
                    >
                      Copy
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9em', color: '#666' }}>
                    {persona.idea_prompt}
                  </p>
                </div>

                <div
                  style={{
                    backgroundColor: '#fff',
                    padding: '10px',
                    borderRadius: '4px',
                    border: '1px solid #eee',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                    }}
                  >
                    <strong>Image Prompt:</strong>
                    <button
                      onClick={() => {
                        navigator.clipboard.writeText(persona.image_prompt)
                        setStatus('Image prompt copied to clipboard!')
                        setTimeout(() => setStatus(''), 2000)
                      }}
                      style={{
                        padding: '4px 8px',
                        backgroundColor: '#e3f2fd',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        color: '#1565c0',
                      }}
                    >
                      Copy
                    </button>
                  </div>
                  <p style={{ margin: 0, fontSize: '0.9em', color: '#666' }}>
                    {persona.image_prompt}
                  </p>
                </div>

                {persona.image_file && (
                  <div style={{ position: 'relative' }}>
                    <img
                      src={URL.createObjectURL(persona.image_file)}
                      alt={persona.name}
                      style={{
                        width: '100%',
                        height: 'auto',
                        borderRadius: '4px',
                        cursor: 'pointer',
                      }}
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = URL.createObjectURL(persona.image_file)
                        link.download = `persona-${index + 1}.png`
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)
                        setStatus('Image downloaded!')
                        setTimeout(() => setStatus(''), 2000)
                      }}
                    />
                    <button
                      onClick={() => {
                        const link = document.createElement('a')
                        link.href = URL.createObjectURL(persona.image_file)
                        link.download = `persona-${index + 1}.png`
                        document.body.appendChild(link)
                        link.click()
                        document.body.removeChild(link)
                        setStatus('Image downloaded!')
                        setTimeout(() => setStatus(''), 2000)
                      }}
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        padding: '6px 12px',
                        backgroundColor: 'rgba(255, 255, 255, 0.9)',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        color: '#1565c0',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                      }}
                    >
                      Download
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

export default App
