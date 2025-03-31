import { openDB } from "./base.ts";
import type { CreateSearchHistoryDto, SearchHistory } from "../types/types.ts";

export const insertSearchHistory = async (
  data: CreateSearchHistoryDto
): Promise<string> => {
  const db = await openDB();
  const tx = db.transaction("SearchHistory", "readwrite");
  const store = tx.objectStore("SearchHistory");
  return new Promise((resolve, reject) => {
    const request = store.add({
      ...data,
      created_date: new Date().toLocaleString(),
    });
    request.onsuccess = () => resolve(request.result as string);
    request.onerror = () => reject(request.error);
  });
};

export const listSearchHistory = async (): Promise<SearchHistory[]> => {
  try {
    const db = await openDB();
    const tx = db.transaction("SearchHistory", "readonly");
    const store = tx.objectStore("SearchHistory");
    const index = store.index("created_date");
    const request = index.openCursor(null, "prev");

    return new Promise((resolve, reject) => {
      const histories: SearchHistory[] = [];

      request.onsuccess = () => {
        const cursor = request.result;
        if (cursor && histories.length < 10) {
          histories.push({
            ...cursor.value,
          });
          cursor.continue();
        } else {
          resolve(histories);
        }
      };

      request.onerror = () => {
        console.error("Error in listSearchHistory:", request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Error in listSearchHistory:", error);
    throw error;
  }
};
