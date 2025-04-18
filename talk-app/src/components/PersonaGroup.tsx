import { useEffect, useMemo, useState } from 'react'
import { Flipper, Flipped } from 'react-flip-toolkit'
import { multipleSelectMode, sortOrder } from '@store/store.ts'
import type { PersonaGroupTypes, PersonaTypes } from '../types/Persona.types.ts'
import PersonaCard from '@components/PersonaCard'
import { useStore } from '@nanostores/react'

const PersonaGroup = ({
    id = '',
    name = 'group-name',
    personaList,
    setPersonaList = (personaList: PersonaTypes[]) => {},
}: PersonaGroupTypes) => {
    const filteredDummyPersonaData: PersonaTypes[] = personaList.filter(
        (persona) => persona.group === name
    )
    const [filteredPersonaList, setFilteredPersonaList] = useState(
        filteredDummyPersonaData
    )
    const isMultipleSelectMode = useStore(multipleSelectMode)
    const currentSortOrder = useStore(sortOrder)
    const SortedPersonaList = useMemo(() => {
        switch (currentSortOrder) {
            case 'desc':
                return [...filteredPersonaList].reverse()
            default:
                return [...filteredPersonaList] // 'asc' のとき
        }
    }, [filteredDummyPersonaData, currentSortOrder])

    useEffect(() => {
        // personaList から直接 PersonaCard をリストレンダリングすると、
        // flipアニメーションがグループ内で完結せず全体に影響してしまうので、
        // 配列 filteredPersonaList を定義し、これをリストレンダリングする。
        setFilteredPersonaList(filteredDummyPersonaData)
    }, [personaList])

    const personaCardDelete = () => {
        const newList = personaList.filter((persona) => !persona.is_deleting)
        setPersonaList(newList)
    }

    const personaCardCreated = (id: string) => {
        const newList = personaList.map((persona) => ({
            ...persona,
            is_creating: false,
        }))
        setPersonaList(newList)
    }

    // flipKey をリストの順序や状態に依存する値にすることで、順序変更時にアニメーションが発生する
    const flipKey = filteredPersonaList
        .map((persona) => `personaData_${persona.id}`)
        .join(',')

    return (
        <section id={id} className="PersonaGroup">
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
                    {SortedPersonaList.map((persona, index) => (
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
