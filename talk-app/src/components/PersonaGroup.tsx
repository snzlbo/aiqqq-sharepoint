import type { PersonaGroupTypes } from '../types/Persona.types.ts'
import PersonaCard from '@components/PersonaCard.tsx'
import { DummyPersonaData } from '@data/persona.data.ts'
import { useEffect } from 'react'
import { listPersonasByGroup } from 'src/server/database/persona'

const PersonaGroup = ({ id = '', name = 'group-name' }: PersonaGroupTypes) => {
  useEffect(() => {
    const fetchData = async () => {
      const data = await listPersonasByGroup()
      console.log('🚀 ~ fetchData ~ data:', data)
    }
    fetchData()
  }, [])
  return (
    <section id={id} className="PersonaGroup">
      <div className="grid gap-1">
        <div className="label">Project</div>
        <h1 className="group">{name}</h1>
      </div>
      <ul className="content">
        <PersonaCard {...DummyPersonaData[0]} />
        <PersonaCard {...DummyPersonaData[1]} />
        <PersonaCard {...DummyPersonaData[2]} />
        <PersonaCard {...DummyPersonaData[0]} />
        <PersonaCard {...DummyPersonaData[1]} />
        <PersonaCard {...DummyPersonaData[2]} />
        <PersonaCard {...DummyPersonaData[0]} />
        <PersonaCard {...DummyPersonaData[1]} />
        <PersonaCard {...DummyPersonaData[2]} />
        <PersonaCard {...DummyPersonaData[0]} />
        <PersonaCard {...DummyPersonaData[1]} />
        <PersonaCard {...DummyPersonaData[2]} />
      </ul>
    </section>
  )
}

export default PersonaGroup
