import type { SearchHistory } from '../../types/SearchHistory.types.ts'
import { addDataWithFK, openDB } from './base.ts'

export const createSearchHistory = async (
    search_query: string,
    group_id: string
): Promise<number | undefined> => {
    return await addDataWithFK(
        'SearchHistory',
        {
            created_date: new Date().toISOString(),
            group_id,
            search_query,
        },
        {
            store: 'Group',
            key: 'group_id',
        }
    )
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
