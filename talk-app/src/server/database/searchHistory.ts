import type { SearchHistory } from '../../types/SearchHistory.types.ts'
import { addDataWithFK, getStore, handleRequest, openDB } from './base.ts'

export const createSearchHistory = async (
    search_query: string
): Promise<number | undefined> => {
    const store = await getStore('SearchHistory', 'readwrite')
    const index = store.index('search_query')
    const existingHistory = await handleRequest(index.get(search_query))

    if (!existingHistory) {
        return addDataWithFK('SearchHistory', {
            created_at: new Date().toISOString(),
            search_query,
        })
    } else {
        existingHistory.updated_at = new Date().toISOString()
        const updateRequest = store.put(existingHistory)

        return new Promise((resolve, reject) => {
            updateRequest.onsuccess = () => resolve(existingHistory.id)
            updateRequest.onerror = () => reject(updateRequest.error)
        })
    }
    return undefined
}

export const listSearchHistories = async (): Promise<SearchHistory[]> => {
    const db = await openDB()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction('SearchHistory', 'readonly')
        const store = transaction.objectStore('SearchHistory')
        const req = store.getAll()

        req.onsuccess = () => {
            const result = (req.result || []).sort((a, b) => {
                return (
                    new Date(b.updated_at ?? b.created_at).getTime() -
                    new Date(a.updated_at ?? a.created_at).getTime()
                )
            })
            resolve(result)
        }

        req.onerror = () => {
            reject(req.error)
        }
    })
}
