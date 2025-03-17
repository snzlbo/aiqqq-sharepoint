import { openDB, addDataWithFK } from "./base.ts";
import type {
  Generation,
  CreateGenerationDto,
  UpdateGenerationDto
} from "../types/types";

export const insertGeneration = async (
  data: CreateGenerationDto
): Promise<number> =>
  await addDataWithFK("Generation", {
    created_date: new Date().toISOString(),
    keywords: data.keywords,
    error_message: data.error_message || ""
  });

export const getGenerationById = async (
  id: number
): Promise<Generation | null> => {
  const db = await openDB();
  const req = db.transaction("Generation").objectStore("Generation").get(id);
  return await new Promise(
    (resolve, reject) => (req.onsuccess = () => resolve(req.result || null))
  );
};

export const updateGeneration = async (
  id: number,
  data: UpdateGenerationDto
): Promise<boolean> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction("Generation", "readwrite");
    const store = tx.objectStore("Generation");
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      const updated = { ...getRequest.result, ...data };
      const putRequest = store.put(updated);
      putRequest.onsuccess = () => resolve(true);
      putRequest.onerror = () => reject(putRequest.error);
    };
    getRequest.onerror = () => reject(getRequest.error);
  });
};

export const deleteGeneration = async (id: number): Promise<boolean> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db
      .transaction("Generation", "readwrite")
      .objectStore("Generation")
      .delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
};
export const listGeneration = async (): Promise<number> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {});
};
