import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { deletePersona, duplicatePersona } from '../backend/database/persona.ts'
import ProfileAvatar from './ProfileAvatar.tsx'
import { Persona } from '../backend/types/index.ts'

export function PersonaCard({
  persona,
  fetch,
  onClick,
}: {
  persona: Persona
  fetch: () => Promise<void>
  onClick?: () => void
}) {
  const navigate = useNavigate()
  const [hover, setHover] = useState(false)

  const handleDeletePersona = async (id: number) => {
    await deletePersona(id)
    await fetch()
  }

  const handleDuplicatePersona = async (id: number) => {
    await duplicatePersona(id)
    await fetch()
  }

  return (
    <div
      style={{
        position: 'relative',
        minHeight: '326px',
        width: '248px',
        backgroundColor: 'white',
        borderRadius: '0.5rem',
        transition: 'opacity 0.3s',
        cursor: 'pointer',
        opacity: hover ? 1 : 0.8,
      }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onClick={onClick}
    >
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: '100%',
          height: '100%',
          backgroundColor: '#FF6C02',
          borderRadius: '0.5rem',
          opacity: hover ? 1 : 0,
          transition: 'opacity 0.3s',
        }}
      />
      {hover && (
        <div
          style={{
            position: 'absolute',
            bottom: '8px',
            left: 0,
            width: 'calc(100% - 16px)',
            display: 'grid',
            gap: '8px',
            gridTemplateColumns: 'repeat(5, 1fr)',
            padding: '0 8px',
            opacity: 1,
          }}
        >
          <button
            style={{
              gridColumn: 'span 3',
              border: '1px solid #fff',
              borderRadius: '4rem',
              backgroundColor: 'transparent',
              color: 'white',
              height: '36px',
              cursor: 'pointer',
            }}
            onClick={(e) => {
              navigate(`/chat/${persona.id}`)
            }}
          >
            Chat
          </button>
          <button
            style={{
              gridColumn: 'span 1',
              border: '1px solid #fff',
              borderRadius: '4rem',
              backgroundColor: 'transparent',
              color: 'white',
              height: '36px',
              cursor: 'pointer',
            }}
            onClick={(e) => {
              e.stopPropagation()
              handleDeletePersona(persona.id)
            }}
          >
            🗑️
          </button>
          <button
            style={{
              gridColumn: 'span 1',
              border: '1px solid #fff',
              borderRadius: '4rem',
              zIndex: 20,
              backgroundColor: 'transparent',
              color: 'white',
              height: '36px',
            }}
            onClick={(e) => {
              e.stopPropagation()
              handleDuplicatePersona(persona.id)
            }}
          >
            📋
          </button>
        </div>
      )}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          padding: '24px',
          paddingBottom: '0',
        }}
      >
        <ProfileAvatar
          imgSrc={persona.thumb_file && URL.createObjectURL(persona.thumb_file)}
        />
        <span
          style={{
            textAlign: 'center',
            zIndex: 20,
            color: hover ? 'white' : 'inherit',
          }}
        >
          {persona.name}
        </span>
      </div>
      <hr style={{ marginTop: '16px', borderColor: 'rgba(0, 0, 0, 0.5)' }} />
      <div
        style={{ marginTop: '16px', padding: '0 24px', paddingBottom: '24px' }}
      >
        <time style={{ fontSize: '0.875rem', color: '#666' }}>
          {new Date(persona.created_at).toLocaleString()}
        </time>
        <p style={{ marginTop: '8px' }}>{persona.other_description}</p>
      </div>
    </div>
  )
}

export default PersonaCard
