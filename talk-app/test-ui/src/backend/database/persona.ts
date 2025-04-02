import { openDB, addDataWithFK } from './base.ts'
import type { Persona, CreatePersonaDto, UpdatePersonaDto } from '../types'
import {
  DALLE_PROMPT,
  FORMAT_EXTRACTED_TEXT_PROMPT,
  GEMINI_EXTRACT_TEXT_PROMPT,
  PERSONA_CHAT_PROMPT,
} from '../static/prompt.ts'

export const createPersona = async (data: CreatePersonaDto): Promise<number> => {
  const id = await addDataWithFK(
    'Persona',
    {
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
      group_id: data.group_id || 'Unknown Group',
    },
    { store: 'Group', key: 'group_id' }
  )

  console.log(`New Persona ID: ${id}`)  // ✅ Debugging log
  return id
}

export const getPersonaById = async (id: number): Promise<Persona | null> => {
  const db = await openDB()
  const req = db.transaction('Persona').objectStore('Persona').get(id)
  return await new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

export const updatePersona = async (
  id: number,
  data: UpdatePersonaDto
): Promise<boolean> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('Persona', 'readwrite')
    const store = tx.objectStore('Persona')
    const getRequest = store.get(id)
    getRequest.onsuccess = () => {
      const updated = {
        ...getRequest.result,
        ...data,
        updated_at: new Date().toISOString,
      }
      const putRequest = store.put(updated)
      putRequest.onsuccess = () => resolve(true)
      putRequest.onerror = () => reject(putRequest.error)
    }
    getRequest.onerror = () => reject(getRequest.error)
  })
}

export const deletePersona = async (id: number): Promise<boolean> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const req = db
      .transaction('Persona', 'readwrite')
      .objectStore('Persona')
      .delete(id)
    req.onsuccess = () => resolve(true)
    req.onerror = () => reject(req.error)
  })
}

export const listPersonas = async (): Promise<Persona[]> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('Persona', 'readonly')
    const store = transaction.objectStore('Persona')
    const req = store.getAll()

    req.onsuccess = () => {
      resolve(req.result || [])
    }

    req.onerror = () => {
      reject(req.error)
    }
  })
}

export const bulkDeletePersonas = async (ids: number[]): Promise<boolean> => {
  try {
    const db = await openDB()

    return new Promise((resolve, reject) => {
      const transaction = db.transaction('Persona', 'readwrite')
      const store = transaction.objectStore('Persona')

      transaction.oncomplete = () => {
        resolve(true)
      }

      transaction.onerror = () => {
        console.error('Bulk delete transaction error:', transaction.error)
        reject(transaction.error)
      }

      ids.forEach((id) => {
        const req = store.delete(id)

        req.onerror = () => {
          console.error(`Error deleting ID ${id}:`, req.error)
          reject(req.error)
        }
      })
    })
  } catch (error) {
    console.error('Error in bulkDeletePersonas:', error)
    return Promise.reject(error)
  }
}
