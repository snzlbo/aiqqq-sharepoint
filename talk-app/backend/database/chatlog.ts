// chatlog.ts
import { openDB, addDataWithFK } from './base.ts'
import type { ChatLog, CreateChatLogDto, UpdateChatLogDto } from '../types'

export const createChatLog = async (data: CreateChatLogDto): Promise<number> =>
  await addDataWithFK(
    'Chatlog',
    {
      persona_id: data.persona_id,
      created_at: new Date().toISOString(),
      updated_at: null,
      conversation_id: data.conversation_id,
      content: data.content,
      prompt: data.prompt,
      role: data.role,
      model: data.model,
      token_count: data.token_count || '',
    },
    { store: 'Persona', key: 'persona_id' }
  )

export const getChatLogById = async (id: number): Promise<ChatLog | null> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const req = db.transaction('Chatlog').objectStore('Chatlog').get(id)
    req.onsuccess = () => resolve(req.result || null)
    req.onerror = () => reject(req.error)
  })
}

export const updateChatLog = async (
  id: number,
  data: UpdateChatLogDto
): Promise<boolean> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction('Chatlog', 'readwrite')
    const store = tx.objectStore('Chatlog')
    const getRequest = store.get(id)

    getRequest.onsuccess = () => {
      if (!getRequest.result) {
        reject(`ChatLog with id ${id} not found.`)
        return
      }

      const updated = {
        ...getRequest.result,
        ...data,
        updated_at: new Date().toISOString(),
      }

      const putRequest = store.put(updated)
      putRequest.onsuccess = () => resolve(true)
      putRequest.onerror = () => reject(putRequest.error)
    }

    getRequest.onerror = () => reject(getRequest.error)
  })
}

export const deleteChatLog = async (id: number): Promise<boolean> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const req = db
      .transaction('Chatlog', 'readwrite')
      .objectStore('Chatlog')
      .delete(id)
    req.onsuccess = () => resolve(true)
    req.onerror = () => reject(req.error)
  })
}

export const listChatLogs = async (): Promise<ChatLog[]> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('Chatlog', 'readonly')
    const store = transaction.objectStore('Chatlog')
    const req = store.getAll()

    req.onsuccess = () => resolve(req.result || [])
    req.onerror = () => reject(req.error)
  })
}

export const bulkDeleteChatLogs = async (ids: number[]): Promise<boolean> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('Chatlog', 'readwrite')
    const store = transaction.objectStore('Chatlog')

    transaction.oncomplete = () => resolve(true)
    transaction.onerror = () => reject(transaction.error)

    ids.forEach((id) => {
      const req = store.delete(id)
      req.onerror = () => reject(req.error)
    })
  })
}