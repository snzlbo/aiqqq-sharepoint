import { openDB, addDataWithFK } from './base.ts'
import type {
  Persona,
  CreatePersonaDto,
  UpdatePersonaDto,
  GroupedPersonas,
} from '../types'
import {
  DALLE_PROMPT,
  FORMAT_EXTRACTED_TEXT_PROMPT,
  GEMINI_EXTRACT_TEXT_PROMPT,
  PERSONA_CHAT_PROMPT,
} from '../static/prompt.ts'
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

export const getPersonaById = async (id: number): Promise<Persona | null> => {
  const store = await getStore('Persona')
  return (await handleRequest(store.get(id))) || null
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

export const listPersonas = async (
  direction: 'ascending' | 'descending' = 'descending'
): Promise<Persona[]> => {
  const store = await getStore('Persona')
  const allPersonas: Persona[] = (await handleRequest(store.getAll())) || []

  return allPersonas.sort((a, b) => {
    const dateA = new Date(a.updated_at || a.created_at).getTime()
    const dateB = new Date(b.updated_at || b.created_at).getTime()
    return direction === 'ascending' ? dateA - dateB : dateB - dateA
  })
}

export const listPersonasByGroup = async (
  groupId?: string
): Promise<GroupedPersonas> => {
  const allPersonas = await listPersonas()
  const groups = await listGroups()

  const grouped: GroupedPersonas = {}

  groups.forEach((group) => {
    grouped[group.id] = {
      groupName: group.name,
      personas: [],
    }
  })

  grouped['ungrouped'] = {
    groupName: 'Unknown Group',
    personas: [],
  }

  allPersonas.forEach((persona) => {
    const groupKey = persona.group_id ? String(persona.group_id) : 'ungrouped'
    if (groupId && groupKey !== groupId) return
    grouped[groupKey].personas.push(persona)
  })

  if (groupId) {
    return grouped[groupId] ? { [groupId]: grouped[groupId] } : {}
  }

  return grouped
}

export const bulkDeletePersonas = async (ids: number[]): Promise<boolean> => {
  const store = await getStore('Persona', 'readwrite')
  await Promise.all(ids.map((id) => handleRequest(store.delete(id))))
  return true
}
