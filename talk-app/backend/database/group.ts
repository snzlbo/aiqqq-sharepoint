import type { Group } from '../types/index.ts';
import { addDataWithFK, openDB } from './base.ts';

const getStore = async (storeName: string, mode: IDBTransactionMode = 'readonly') => {
  const db = await openDB();
  const tx = db.transaction(storeName, mode);
  return tx.objectStore(storeName);
};

const handleRequest = <T>(request: IDBRequest<T>): Promise<T> => {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
};

export const createGroup = async (name: string): Promise<number | undefined> => {
  return await addDataWithFK('Group', {
    created_date: new Date().toISOString(),
    name,
  });
};

export const updateGroup = async (id: number, name: string): Promise<void> => {
  const store = await getStore('Group', 'readwrite');
  const index = store.index('name');

  const existingGroup = await handleRequest(index.get(name));

  if (existingGroup && existingGroup.id !== id) {
    throw new Error('Another group with this name already exists');
  }

  const group = await handleRequest(store.get(id));

  if (!group) {
    throw new Error('Group not found');
  }

  group.name = name;
  group.updated_at = new Date().toISOString();

  await handleRequest(store.put(group));
};

export const deleteGroup = async (id: number): Promise<boolean> => {
  const store = await getStore('Group', 'readwrite');
  await handleRequest(store.delete(id));
  return true;
};

export const listGroups = async (): Promise<Group[]> => {
  const store = await getStore('Group');
  const groups = await handleRequest(store.getAll());

  return (groups || []).sort(
    (a, b) => new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime()
  );
};

export const updateGroupTimestamp = async (groupId: number): Promise<void> => {
  const store = await getStore('Group', 'readwrite');
  const group = await handleRequest(store.get(groupId));

  if (!group) {
    throw new Error('Group not found');
  }

  group.updated_at = new Date().toISOString();
  await handleRequest(store.put(group));
};