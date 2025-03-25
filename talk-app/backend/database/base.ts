const DB_NAME = 'TalkMock'
const DB_VERSION = 1

const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result
      // Persona Table
      if (!db.objectStoreNames.contains('Persona')) {
        const store = db.createObjectStore('Persona', {
          keyPath: 'id',
          autoIncrement: true,
        })
        store.createIndex('created_at', 'created_at', { unique: false })
        store.createIndex('name', 'name', { unique: false })
        store.createIndex('other_description', 'other_description', { unique: false })
        store.createIndex('profile_description', 'profile_description', { unique: false })
        store.createIndex('original_file_path', 'original_file_path', { unique: false })
        store.createIndex('thumb_file_path', 'thumb_file_path', { unique: false })
        store.createIndex('extraction_prompt', 'extraction_prompt', { unique: false })
        store.createIndex('format_extraction_prompt', 'format_extraction_prompt', { unique: false })
        store.createIndex('chat_prompt', 'chat_prompt', { unique: false })
        store.createIndex('status', 'status', { unique: false })
        store.createIndex('dalle_prompt', 'dalle_prompt', { unique: false })
        store.createIndex('img_gen_model', 'img_gen_model', { unique: false })
      }
    }

    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

const addDataWithFK = async (storeName: string, data: any, foreignKey?: { store: string; key: string }): Promise<number> => {
  const db = await openDB()

  return new Promise((resolve, reject) => {
    const tx = db.transaction([storeName, foreignKey?.store || ''].filter(Boolean), 'readwrite')

    if (foreignKey) {
      const fkStore = tx.objectStore(foreignKey.store)
      const fkRequest = fkStore.get(data[foreignKey.key])

      fkRequest.onsuccess = () => {
        if (!fkRequest.result) {
          reject(`Foreign key constraint failed: ${foreignKey.store}.${foreignKey.key} does not exist.`)
          return
        }
        const store = tx.objectStore(storeName)
        const request = store.add(data)
        request.onsuccess = () => resolve(request.result as number)
        request.onerror = () => reject(request.error)
      }

      fkRequest.onerror = () => reject(fkRequest.error)
    } else {
      const store = tx.objectStore(storeName)
      const request = store.add(data)
      request.onsuccess = () => resolve(request.result as number)
      request.onerror = () => reject(request.error)
    }
  })
}

export { openDB, addDataWithFK }
