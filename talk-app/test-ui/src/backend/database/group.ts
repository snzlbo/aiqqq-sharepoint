import type { Group } from '../types/index.ts'
import { addDataWithFK, openDB } from './base.ts'

export const createGroup = async (
  name: string
): Promise<number | undefined> => {
  return await addDataWithFK('Group', {
    created_date: new Date().toISOString(),
    name,
  })
}

export const updateGroup = async (id: number, name: string) => {
  const db = await openDB()
  const tx = db.transaction('Group', 'readwrite')
  const store = tx.objectStore('Group')

  const index = store.index('name')
  const findRequest = index.get(name)

  return new Promise<void>((resolve, reject) => {
    findRequest.onsuccess = () => {
      const existingGroup = findRequest.result

      if (existingGroup && existingGroup.id !== id) {
        reject(new Error('Another group with this name already exists'))
      } else {
        const getRequest = store.get(id)
        getRequest.onsuccess = () => {
          const group = getRequest.result
          if (group) {
            group.name = name
            group.updated_at = new Date().toISOString()
            const updateRequest = store.put(group)
            updateRequest.onsuccess = () => resolve()
            updateRequest.onerror = () => reject(updateRequest.error)
          } else {
            reject(new Error('Group not found'))
          }
        }

        getRequest.onerror = () => reject(getRequest.error)
      }
    }

    findRequest.onerror = () => reject(findRequest.error)
  })
}

export const deleteGroup = async (id: number): Promise<boolean> => {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const req = db
      .transaction('Group', 'readwrite')
      .objectStore('Group')
      .delete(id)
    req.onsuccess = () => resolve(true)
    req.onerror = () => reject(req.error)
  })
}

export const listGroups = async (): Promise<Group[]> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('Group', 'readonly');
    const store = transaction.objectStore('Group');
    const req = store.getAll();

    req.onsuccess = () => {
      const groups = req.result || [];
      groups.sort((a, b) => new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()); // ✅ Ensure this line exists
      resolve(groups);
    };

    req.onerror = () => reject(req.error);
  });
};

export const updateGroupTimestamp = async (groupId: number): Promise<void> => {
  const db = await openDB();
  const tx = db.transaction('Group', 'readwrite');
  const store = tx.objectStore('Group');
  const getRequest = store.get(groupId);

  return new Promise((resolve, reject) => {
    getRequest.onsuccess = () => {
      const group = getRequest.result;
      if (group) {
        group.updated_at = new Date().toISOString(); // ✅ Ensure this line exists
        const updateRequest = store.put(group);
        updateRequest.onsuccess = () => resolve();
        updateRequest.onerror = () => reject(updateRequest.error);
      } else {
        reject(new Error('Group not found'));
      }
    };
    getRequest.onerror = () => reject(getRequest.error);
  });
};