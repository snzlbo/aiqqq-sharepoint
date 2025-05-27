const DB_NAME = 'FlashApp';
const DB_VERSION = 1;

export const openDB = (): Promise<IDBDatabase> => {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;
      // Generation Table
      if (!db.objectStoreNames.contains('Generation')) {
        const store = db.createObjectStore('Generation', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('created_date', 'created_date', { unique: false });
        store.createIndex('keywords', 'keywords', { unique: false });
        store.createIndex('error_message', 'error_message', { unique: false });
        store.createIndex('theme', 'theme', { unique: false });
        store.createIndex('idea_prompt', 'idea_prompt', {
          unique: false,
        });
        store.createIndex('is_new', 'is_new', {
          unique: false,
        });
      }

      // Banner Table
      if (!db.objectStoreNames.contains('Banner')) {
        const store = db.createObjectStore('Banner', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('generation_id', 'generation_id', { unique: false });
        store.createIndex('created_date', 'created_date', { unique: false });
        store.createIndex('updated_date', 'updated_date', { unique: false });
        store.createIndex('name', 'name', { unique: false });
        store.createIndex('description', 'description', { unique: false });
        store.createIndex('idea_prompt', 'idea_prompt', { unique: false });
        store.createIndex('image_prompt', 'image_prompt', { unique: false });
        store.createIndex('score', 'score', { unique: false });
        store.createIndex('image_file', 'image_file', { unique: false });
        store.createIndex('image_generated', 'image_generated', {
          unique: false,
        });
      }

      // Pin Table
      if (!db.objectStoreNames.contains('Pin')) {
        const store = db.createObjectStore('Pin', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('banner_id', 'banner_id', { unique: false }); // Foreign Key Simulation
        store.createIndex('created_date', 'created_date', { unique: false });
      }

      // PromptTemplate Table
      if (!db.objectStoreNames.contains('PromptTemplate')) {
        const store = db.createObjectStore('PromptTemplate', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('idea_prompt', 'idea_prompt', { unique: false });
        store.createIndex('image_prompt', 'image_prompt', { unique: false });
        store.createIndex('image_model', 'image_model', { unique: false });
        store.createIndex('idea_model', 'idea_model', { unique: false });
        store.createIndex('language', 'language', { unique: false });
        store.createIndex('created_date', 'created_date', { unique: false });
        store.createIndex('updated_date', 'updated_date', { unique: false });
      }
      // SearchHistory Table
      if (!db.objectStoreNames.contains('SearchHistory')) {
        const store = db.createObjectStore('SearchHistory', {
          keyPath: 'id',
          autoIncrement: true,
        });
        store.createIndex('search_query', 'search_query', { unique: false });
        store.createIndex('created_date', 'created_date', { unique: false });
      }
    };

    request.onsuccess = () => {
      return resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
};

export const addDataWithFK = async (
  storeName: string,
  data: any,
  foreignKey?: { store: string; key: string }
): Promise<number> => {
  const db = await openDB();

  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      [storeName, foreignKey?.store || ''].filter(Boolean),
      'readwrite'
    );

    if (foreignKey) {
      const fkStore = tx.objectStore(foreignKey.store);
      const fkRequest = fkStore.get(data[foreignKey.key]);

      fkRequest.onsuccess = () => {
        if (!fkRequest.result) {
          reject(
            `Foreign key constraint failed: ${foreignKey.store}.${foreignKey.key} does not exist.`
          );
          return;
        }
        const store = tx.objectStore(storeName);
        const request = store.add(data);
        request.onsuccess = () => resolve(request.result as number);
        request.onerror = () => reject(request.error);
      };

      fkRequest.onerror = () => reject(fkRequest.error);
    } else {
      const store = tx.objectStore(storeName);
      const request = store.add(data);
      request.onsuccess = () => resolve(request.result as number);
      request.onerror = () => reject(request.error);
    }
  });
};
