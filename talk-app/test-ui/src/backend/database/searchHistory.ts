import { SearchHistory } from '../types/index.ts'
import { addDataWithFK, openDB } from './base.ts'

export const createSearchHistory = async (
  search_query: string
): Promise<number | undefined> => {
  return await addDataWithFK('SearchHistory', {
    created_date: new Date().toISOString(),
    search_query,
  })
}

export const listSearchHistories = async (): Promise<SearchHistory[]> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('SearchHistory', 'readonly')
    const store = transaction.objectStore('SearchHistory')
    const req = store.getAll()

    req.onsuccess = () => {
      resolve(req.result || [])
    }

    req.onerror = () => {
      reject(req.error)
    }
  })
}