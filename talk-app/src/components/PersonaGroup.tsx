import { useEffect, useState } from 'react'
import { Flipper, Flipped } from 'react-flip-toolkit'
import { multipleSelectMode } from '@store/store.ts'
import type { PersonaGroupTypes, PersonaTypes } from '../types/Persona.types.ts'
import PersonaCard from '@components/PersonaCard'
import { useStore } from '@nanostores/react'
import { deletePersona } from 'src/server/database/persona.ts'

const PersonaGroup = ({
    id = 'ungrouped',
    name = '未設定',
    personaList,
    fetch,
}: PersonaGroupTypes) => {
    const [filteredPersonaList, setFilteredPersonaList] = useState(personaList)
    const isMultipleSelectMode = useStore(multipleSelectMode)
    const deletingIds = useState<number[]>([])
    const creatingIds = useState<number[]>([])

    useEffect(() => {
        // personaList から直接 PersonaCard をリストレンダリングすると、
        // flipアニメーションがグループ内で完結せず全体に影響してしまうので、
        // 配列 filteredPersonaList を定義し、これをリストレンダリングする。
        setFilteredPersonaList(personaList)
    }, [personaList])

    const personaCardDelete = async (id: number) => {
        await deletePersona(id)
        fetch()
    }

    const personaCardCreated = (id: string) => {
        const newList = personaList.map((persona) => ({
            ...persona,
            is_creating: false,
        }))
        fetch()
    }

    // flipKey をリストの順序や状態に依存する値にすることで、順序変更時にアニメーションが発生する
    const flipKey = filteredPersonaList
        .map((persona) => `personaData_${persona.id}`)
        .join(',')

    return (
        <section id={String(id)} className="PersonaGroup">
            <div className="grid gap-1">
                <div className="label">Project</div>
                <h1
                    className={`group ${isMultipleSelectMode ? 'group--sm' : ''}`}
                >
                    {name}
                </h1>
            </div>
            <Flipper className="" flipKey={flipKey} spring={{ damping: 30 }}>
                <ul className="content">
                    {personaList.map((persona, index) => (
                        <Flipped key={persona.id} flipId={persona.id}>
                            <PersonaCard
                                key={index}
                                {...persona}
                                onDelete={personaCardDelete}
                                onCreated={personaCardCreated}
                            />
                        </Flipped>
                    ))}
                </ul>
            </Flipper>
        </section>
    )
}

export default PersonaGroup
