import { addDataWithFK, openDB } from "./base.ts";
import type {
  PromptTemplate,
  CreatePromptTemplateDto,
  UpdatePromptTemplateDto
} from "../types/types.ts";

export const addPromptTemplate = async (data: CreatePromptTemplateDto) => {
  try {
    const promptData = {
      ...data,
      created_date: new Date().toISOString()
    };

    const promptId = await addDataWithFK("PromptTemplate", promptData);
    console.log("PromptTemplate added with ID:", promptId);
    return promptId;
  } catch (error) {
    console.error("Error adding prompt template:", error);
  }
};

export const getLastPromptTemplate =
  async (): Promise<PromptTemplate | null> => {
    try {
      const db = await openDB();
      const tx = db.transaction("PromptTemplate", "readonly");
      const store = tx.objectStore("PromptTemplate");
      const index = store.index("created_date");
      const request = index.openCursor(null, "prev");

      return new Promise((resolve, reject) => {
        request.onsuccess = () => {
          const cursor = request.result;
          if (cursor) {
            const lastTemplate = cursor.value;
            resolve({
              ...lastTemplate,
              updated_date:
                lastTemplate.updated_date || lastTemplate.created_date
            });
          } else {
            // Return null if no template exists
            resolve(null);
          }
        };
        request.onerror = () => {
          console.error("Error in getLastPromptTemplate:", request.error);
          reject(request.error);
        };
      });
    } catch (error) {
      console.error("Error in getLastPromptTemplate:", error);
      throw error;
    }
  };

export const updatePromptTemplate = async (
  id: number,
  data: UpdatePromptTemplateDto
): Promise<boolean> => {
  try {
    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");
    const getRequest = store.get(id);

    return new Promise((resolve, reject) => {
      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        if (!existingData) {
          reject(new Error("Template not found"));
          return;
        }

        const updatedData = {
          ...existingData,
          ...data,
          created_date: existingData.created_date
        };

        const updateRequest = store.put(updatedData);
        updateRequest.onsuccess = () => resolve(true);
        updateRequest.onerror = () => reject(updateRequest.error);
      };
      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updatePromptTemplate:", error);
    return false;
  }
};
