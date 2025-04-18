import { openDB, addDataWithFK } from './base.ts'
import type {
    PersonaTypes,
    CreatePersonaDto,
    UpdatePersonaDto,
    PersonaGroupTypes,
} from '../../types/Persona.types.ts'
import {
    DALLE_PROMPT,
    FORMAT_EXTRACTED_TEXT_PROMPT,
    GEMINI_EXTRACT_TEXT_PROMPT,
    PERSONA_CHAT_PROMPT,
} from '../../static/prompt.ts'
import { listGroups, updateGroup } from './group.ts'
import { getStore, handleRequest } from './base.ts'

export const createPersona = async (
    data: CreatePersonaDto
): Promise<number> => {
    const personaData = {
        created_date: new Date().toISOString(),
        name: data.name,
        profile_description: data.profile_description || '',
        other_description: data.other_description || '',
        original_file: data.original_file,
        thumb_file: data.thumb_file,
        status: data.status || 1,
        extraction_prompt: data.extraction_prompt || GEMINI_EXTRACT_TEXT_PROMPT,
        format_extraction_prompt:
            data.format_extraction_prompt || FORMAT_EXTRACTED_TEXT_PROMPT,
        chat_prompt: data.chat_prompt || PERSONA_CHAT_PROMPT,
        img_gen_prompt: data.img_gen_prompt || DALLE_PROMPT,
        img_gen_model: data.img_gen_model || 'dall-e-3',
        group_id: data.group_id,
    }
    let id: number | null = null

    if (personaData.group_id) {
        id = await addDataWithFK('Persona', personaData, {
            store: 'Group',
            key: 'group_id',
        })
        await updateGroup(personaData.group_id)
    } else {
        await addDataWithFK('Persona', personaData)
    }

    return Number(id)
}

export const getPersonaById = async (
    id: number
): Promise<PersonaTypes | null> => {
    const store = await getStore('Persona')
    const persona = handleRequest(store.get(id))
        .then((resp) => {
            return resp || null
        })
        .catch((err) => {
            throw new Error('Error fetching persona: ' + err)
        })
    return persona
}

export const updatePersona = async (
    id: number,
    data: UpdatePersonaDto
): Promise<boolean> => {
    const store = await getStore('Persona', 'readwrite')
    const existingPersona = await handleRequest(store.get(id))

    if (!existingPersona) {
        throw new Error('Persona not found')
    }

    const updatedPersona = {
        ...existingPersona,
        ...data,
        updated_at: new Date().toISOString(),
    }

    await handleRequest(store.put(updatedPersona))

    return true
}

export const deletePersona = async (id: number): Promise<boolean> => {
    const store = await getStore('Persona', 'readwrite')
    await handleRequest(store.delete(id))
    return true
}

export const duplicatePersona = async (id: number): Promise<number> => {
    const store = await getStore('Persona', 'readwrite')
    const existingPersona = await handleRequest(store.get(id))

    if (!existingPersona) {
        throw new Error('Persona not found')
    }

    const duplicatedPersona = {
        ...existingPersona,
        name: `${existingPersona.name} (Copy)`,
        created_date: new Date().toISOString(),
    }

    delete duplicatedPersona.id
    const newId = await handleRequest(store.add(duplicatedPersona))
    return newId as number
}

export const listPersonas = async (
    direction: 'ascending' | 'descending' = 'descending'
): Promise<PersonaTypes[]> => {
    const store = await getStore('Persona')
    const allPersonas: PersonaTypes[] =
        (await handleRequest(store.getAll())) || []

    return allPersonas.sort((a, b) => {
        const dateA = new Date(a.updated_at || a.created_at).getTime()
        const dateB = new Date(b.updated_at || b.created_at).getTime()
        return direction === 'ascending' ? dateA - dateB : dateB - dateA
    })
}

export const listPersonasByGroup = async (
    groupId?: number
): Promise<PersonaGroupTypes[]> => {
    const allPersonas = await listPersonas()
    const groups = await listGroups()

    const grouped: PersonaGroupTypes[] = []
    const groupMap = groups.reduce(
        (map, group) => {
            map[group.id] = {
                id: group.id,
                name: group.name,
                personaList: [],
            }
            return map
        },
        {} as { [key: string]: PersonaGroupTypes }
    )

    allPersonas.forEach((persona) => {
        const groupKey = persona.group_id ? persona.group_id : 'ungrouped'
        if (groupId && groupKey !== groupId) return

        if (!groupMap[groupKey]) {
            groupMap[groupKey] = {
                id: groupKey,
                name: groupKey === 'ungrouped' ? '未設定' : '',
                personaList: [],
            }
        }

        groupMap[groupKey].personaList.push(persona)
    })

    Object.values(groupMap).forEach((groupedItem) => {
        if (groupId) {
            if (groupedItem.id === groupId) {
                groupedItem.personaList.sort((a, b) => {
                    const dateA = new Date(
                        a.updated_at ?? a.created_at
                    ).getTime()
                    const dateB = new Date(
                        b.updated_at ?? b.created_at
                    ).getTime()
                    return dateA - dateB
                })
                grouped.push(groupedItem)
            }
        } else {
            groupedItem.personaList.sort((a, b) => {
                const dateA = new Date(a.updated_at ?? a.created_at).getTime()
                const dateB = new Date(b.updated_at ?? a.created_at).getTime()
                return dateA - dateB
            })
            grouped.push(groupedItem)
        }
    })

    return grouped
}

export const bulkDeletePersonas = async (ids: number[]): Promise<boolean> => {
    const store = await getStore('Persona', 'readwrite')
    await Promise.all(ids.map((id) => handleRequest(store.delete(id))))
    return true
}
