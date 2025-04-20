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
            created_date: new Date().toISOString(),
            search_query,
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
                    new Date(b.created_at).getTime() -
                    new Date(a.created_at).getTime()
                )
            })
            resolve(result)
        }

        req.onerror = () => {
            reject(req.error)
        }
    })
}

export const updateSearchHistory = async (
    id: number,
    updatedFields: Partial<SearchHistory>
): Promise<boolean> => {
    const db = await openDB()

    return new Promise((resolve, reject) => {
        const transaction = db.transaction('SearchHistory', 'readwrite')
        const store = transaction.objectStore('SearchHistory')
        const request = store.get(id)

        request.onsuccess = () => {
            const data = request.result

            if (!data) {
                reject(`SearchHistory entry with ID ${id} not found`)
                return
            }

            // Update the fields
            const updatedData = { ...data, ...updatedFields }

            const updateRequest = store.put(updatedData)

            updateRequest.onsuccess = () => {
                resolve(true)
            }

            updateRequest.onerror = () => {
                reject(updateRequest.error)
            }
        }

        request.onerror = () => {
            reject(request.error)
        }
    })
}
