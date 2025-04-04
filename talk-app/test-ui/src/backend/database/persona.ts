import { openDB, addDataWithFK } from './base.ts';
import type { Persona, CreatePersonaDto, UpdatePersonaDto, GroupedPersonas } from '../types';
import {
  DALLE_PROMPT,
  FORMAT_EXTRACTED_TEXT_PROMPT,
  GEMINI_EXTRACT_TEXT_PROMPT,
  PERSONA_CHAT_PROMPT,
} from '../static/prompt.ts';
import { listGroups, updateGroupTimestamp } from './group.ts';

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

export const createPersona = async (data: CreatePersonaDto): Promise<number> => {
  const personaData = {
    created_date: new Date().toISOString(),
    name: data.name,
    profile_description: data.profile_description || '',
    other_description: data.other_description || '',
    original_file: data.original_file,
    thumb_file: data.thumb_file,
    status: data.status || 1,
    extraction_prompt: data.extraction_prompt || GEMINI_EXTRACT_TEXT_PROMPT,
    format_extraction_prompt: data.format_extraction_prompt || FORMAT_EXTRACTED_TEXT_PROMPT,
    chat_prompt: data.chat_prompt || PERSONA_CHAT_PROMPT,
    img_gen_prompt: data.img_gen_prompt || DALLE_PROMPT,
    img_gen_model: data.img_gen_model || 'dall-e-3',
    group_id: data.group_id || null,
  };

  const id = await addDataWithFK('Persona', personaData, { store: 'Group', key: 'group_id' });
  console.log(`New Persona ID: ${id}`);
  return id;
};

export const getPersonaById = async (id: number): Promise<Persona | null> => {
  const store = await getStore('Persona');
  return (await handleRequest(store.get(id))) || null;
};

export const updatePersona = async (id: number, data: UpdatePersonaDto): Promise<boolean> => {
  const store = await getStore('Persona', 'readwrite');
  const existingPersona = await handleRequest(store.get(id));

  if (!existingPersona) {
    throw new Error('Persona not found');
  }

  const updatedPersona = {
    ...existingPersona,
    ...data,
    updated_at: new Date().toISOString(),
  };

  await handleRequest(store.put(updatedPersona));

  if (updatedPersona.group_id) {
    await updateGroupTimestamp(updatedPersona.group_id);
  }

  return true;
};

export const deletePersona = async (id: number): Promise<boolean> => {
  const store = await getStore('Persona', 'readwrite');
  await handleRequest(store.delete(id));
  return true;
};

export const listPersonas = async (): Promise<Persona[]> => {
  const store = await getStore('Persona');
  return (await handleRequest(store.getAll())) || [];
};

export const listPersonasByGroup = async (groupId: number | null): Promise<Persona[]> => {
  const allPersonas = await listPersonas();
  return groupId === null
    ? allPersonas.filter(p => !p.group_id)
    : allPersonas.filter(p => p.group_id === groupId);
};

export const bulkDeletePersonas = async (ids: number[]): Promise<boolean> => {
  const store = await getStore('Persona', 'readwrite');
  await Promise.all(ids.map(id => handleRequest(store.delete(id))));
  return true;
};

export const groupPersonas = async (): Promise<GroupedPersonas> => {
  const [personas, groups] = await Promise.all([listPersonas(), listGroups()]);

  const grouped: GroupedPersonas = {};

  groups.forEach(group => {
    if (group.id !== undefined) {
      grouped[group.id] = {
        groupName: group.name,
        personas: [],
      };
    }
  });

  personas.forEach(persona => {
    const groupId = persona.group_id;
    const targetGroup = groupId && grouped[groupId] ? grouped[groupId] : (grouped['ungrouped'] ||= { groupName: 'Ungrouped', personas: [] });
    targetGroup.personas.push(persona);
  });

  Object.values(grouped).forEach(group => {
    group.personas.sort((a, b) => new Date(b.updated_at || 0).getTime() - new Date(a.updated_at || 0).getTime());
  });

  return grouped;
};