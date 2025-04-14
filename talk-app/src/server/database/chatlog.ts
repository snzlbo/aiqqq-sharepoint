// chatlog.ts
import { openDB, addDataWithFK } from './base.ts'
import type {
    Chatlog,
    CreateChatLogDto,
    UpdateChatLogDto,
} from '../../types/Chatlog.types.ts'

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

export const getChatLogById = async (id: number): Promise<Chatlog | null> => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const req = db.transaction('Chatlog').objectStore('Chatlog').get(id)
        req.onsuccess = () => resolve(req.result || null)
        req.onerror = () => reject(req.error)
    })
}

export const getChatLogsByConversationId = async (
    conversation_id: string
): Promise<Chatlog[] | null> => {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const transaction = db.transaction('Chatlog', 'readonly')
        const store = transaction.objectStore('Chatlog')
        const index = store.index('conversation_id')
        const req = index.getAll(conversation_id)

        req.onsuccess = () => resolve(req.result || null)
        req.onerror = () => reject(req.error)
    })
}

export async function getChatLogsByPersonaId(personaId: number) {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open('TalkMock')

        request.onsuccess = (event) => {
            const db = (event.target as IDBOpenDBRequest).result
            const transaction = db.transaction(['Chatlog'], 'readonly')
            const store = transaction.objectStore('Chatlog')
            const index = store.index('persona_id')

            const chatLogs: Record<string, any[]> = {}

            const cursorRequest = index.openCursor(IDBKeyRange.only(personaId))

            cursorRequest.onsuccess = (event) => {
                const cursor = (event.target as IDBRequest<IDBCursorWithValue>)
                    .result

                if (cursor) {
                    const log = cursor.value
                    const conversation_id = log.conversation_id

                    if (!chatLogs[conversation_id]) {
                        chatLogs[conversation_id] = []
                    }
                    chatLogs[conversation_id].push(log)

                    cursor.continue()
                } else {
                    Object.keys(chatLogs).forEach((conversation_id) => {
                        chatLogs[conversation_id].sort(
                            (a, b) => a.timestamp - b.timestamp
                        )
                    })

                    resolve(chatLogs)
                }
            }

            cursorRequest.onerror = () => reject('Failed to fetch chat logs')
        }

        request.onerror = () => reject('Failed to open database')
    })
}

export async function getLastMessages() {
    const db = await openDB()
    return new Promise((resolve, reject) => {
        const tx = db.transaction('chatlogs', 'readonly')
        const store = tx.objectStore('chatlogs')
        const request = store.getAll()

        request.onsuccess = () => {
            const allLogs: any[] = request.result
            const conversations: Record<string, any> = {}

            allLogs.forEach((log) => {
                if (
                    !conversations[log.conversation_id] ||
                    new Date(log.timestamp) >
                        new Date(conversations[log.conversation_id].timestamp)
                ) {
                    conversations[log.conversation_id] = log
                }
            })

            resolve(
                Object.values(conversations).map((log) => ({
                    conversation_id: log.conversation_id,
                    lastMessage: log.content,
                    timestamp: log.timestamp,
                    date: log.timestamp.split('T')[0],
                    time: log.timestamp.split('T')[1].split('.')[0],
                }))
            )
        }

        request.onerror = () => reject(request.error)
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

export const listChatLogs = async (): Promise<Chatlog[]> => {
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
