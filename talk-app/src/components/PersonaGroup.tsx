import type { PersonaGroupTypes } from '../types/Persona.types.ts'
import PersonaCard from '@components/PersonaCard.tsx'
import { useEffect, useState } from 'react'
import { listPersonas, createPersona } from 'src/server/database/persona'
import type { Persona } from 'src/server/types/index.ts'

const PersonaGroup = ({ id = '', name = 'group-name' }: PersonaGroupTypes) => {
    const [personas, setPersonas] = useState<Persona[]>([])

    useEffect(() => {
        const fetchData = async () => {
            try {
                const data = await listPersonas()
                setPersonas(data)
            } catch (error) {
                console.error('Failed to fetch personas:', error)
            }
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
                {personas.map((persona) => (
                    <PersonaCard key={persona.id} {...persona} />
                ))}
            </ul>
        </section>
    )
}

export default PersonaGroup
