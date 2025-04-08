import { openDB } from "./index.ts";
import type {
  LanguageDto,
  PromptTemplate,
  IdeaModelDto,
  ImageModelDto,
  IdeaPromptDto,
  ImagePromptDto
} from "../types/index.ts";
import { default_prompt } from "../static/defaultPrompt.ts";

export const insertPromptTemplate = async (data: PromptTemplate) => {
  try {
    const promptData = {
      ...data,
      created_date: new Date().toLocaleString()
    };

    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");
    const request = store.add(promptData);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => {
        console.log("Prompt template added successfully:", request.result);
        resolve(request.result.toString());
      };
      request.onerror = () => {
        console.error("Error adding prompt template:", request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Error adding prompt template:", error);
  }
};

export const getLastPromptTemplate =
  async (): Promise<PromptTemplate | null> => {
    try {
      const db = await openDB();
      const tx = db.transaction("PromptTemplate", "readwrite");
      const store = tx.objectStore("PromptTemplate");
      const index = store.index("created_date");
      const request = index.openCursor(null, "prev");

      return new Promise((resolve, reject) => {
        request.onsuccess = async () => {
          const cursor = request.result;
          if (cursor) {
            const lastTemplate = cursor.value;
            resolve({
              ...lastTemplate,
              updated_date:
                lastTemplate.updated_date || lastTemplate.created_date
            });
          } else {
            const currentDate = new Date().toISOString();

            const defaultPromptTemplate: Omit<PromptTemplate, "id"> = {
              idea_prompt: default_prompt.idea_prompt,
              image_prompt: default_prompt.image_prompt,
              language: default_prompt.language as "ja" | "en",
              idea_model: default_prompt.idea_model as "VertexAI" | "OpenAI",
              image_model: default_prompt.image_model as
                | "VertexAI"
                | "OpenAI"
                | "Firefly",
              created_date: currentDate,
              updated_date: currentDate
            };

            try {
              const addRequest = store.add(defaultPromptTemplate);
              addRequest.onsuccess = () => {
                const newId = addRequest.result;
                resolve({
                  ...defaultPromptTemplate,
                  id: newId as number
                });
              };
              addRequest.onerror = () => {
                console.error("Error adding default prompt:", addRequest.error);
                resolve(null);
              };
            } catch (error) {
              console.error("Error adding default prompt:", error);
              resolve(null);
            }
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
export const updateLastDataLanguage = async (
  data: LanguageDto
): Promise<string> => {
  try {
    console.log("updateLastDataLanguage called with data:", data);
    const lastTemplate = await getLastPromptTemplate();
    if (!lastTemplate) {
      throw new Error("No template found to update");
    }

    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");

    return new Promise((resolve, reject) => {
      const getRequest = store.get(lastTemplate.id);

      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        const putRequest = store.put({
          ...existingData,
          language: data.language,
          updated_date: new Date().toLocaleString()
        });

        putRequest.onsuccess = () => {
          console.log("Language update success:", putRequest.result);
          resolve(putRequest.result.toString());
        };
        putRequest.onerror = () => {
          console.error("Language update error:", putRequest.error);
          reject(putRequest.error);
        };
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updateLastDataLanguage:", error);
    throw error;
  }
};

export const updateLastDataIdeaModel = async (
  data: IdeaModelDto
): Promise<string> => {
  try {
    console.log("updateLastDataIdeaModel called with data:", data);
    const lastTemplate = await getLastPromptTemplate();
    if (!lastTemplate) {
      throw new Error("No template found to update");
    }

    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");

    let model: string;
    if (data.idea_model === "VertexAI") {
      model = "VertexAI";
    } else if (data.idea_model === "OpenAI") {
      model = "OpenAI";
    } else {
      throw new Error("Invalid idea model selected");
    }

    return new Promise((resolve, reject) => {
      const getRequest = store.get(lastTemplate.id);

      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        const putRequest = store.put({
          ...existingData,
          idea_model: model,
          updated_date: new Date().toLocaleString()
        });

        putRequest.onsuccess = () => {
          console.log("Idea model update success:", putRequest.result);
          resolve(putRequest.result.toString());
        };
        putRequest.onerror = () => {
          console.error("Idea model update error:", putRequest.error);
          reject(putRequest.error);
        };
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updateLastDataIdeaModel:", error);
    throw error;
  }
};

export const updateLastDataImageModel = async (
  data: ImageModelDto
): Promise<string> => {
  try {
    console.log("updateLastDataImageModel called with data:", data);
    const lastTemplate = await getLastPromptTemplate();
    if (!lastTemplate) {
      throw new Error("No template found to update");
    }

    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");

    let model: string;
    if (data.image_model === "VertexAI") {
      model = "VertexAI";
    } else if (data.image_model === "Firefly") {
      model = "Firefly";
    } else if (data.image_model === "OpenAI") {
      model = "OpenAI";
    } else {
      throw new Error("Invalid image model selected");
    }

    return new Promise((resolve, reject) => {
      const getRequest = store.get(lastTemplate.id);

      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        const putRequest = store.put({
          ...existingData,
          image_model: model,
          updated_date: new Date().toLocaleString()
        });

        putRequest.onsuccess = () => {
          console.log("Image model update success:", putRequest.result);
          resolve(putRequest.result.toString());
        };
        putRequest.onerror = () => {
          console.error("Image model update error:", putRequest.error);
          reject(putRequest.error);
        };
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updateLastDataImageModel:", error);
    throw error;
  }
};

export const updateLastDataIdeaPrompt = async (
  data: IdeaPromptDto
): Promise<string> => {
  try {
    console.log("updateLastDataLanguage called with data:", data);
    const lastTemplate = await getLastPromptTemplate();
    if (!lastTemplate) {
      throw new Error("No template found to update");
    }

    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");

    return new Promise((resolve, reject) => {
      const getRequest = store.get(lastTemplate.id);

      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        const putRequest = store.put({
          ...existingData,
          idea_prompt: data.idea_prompt,
          updated_date: new Date().toLocaleString()
        });

        putRequest.onsuccess = () => {
          console.log("Language update success:", putRequest.result);
          resolve(putRequest.result.toString());
        };
        putRequest.onerror = () => {
          console.error("Language update error:", putRequest.error);
          reject(putRequest.error);
        };
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updateLastDataLanguage:", error);
    throw error;
  }
};

export const updateLastDataImagePrompt = async (
  data: ImagePromptDto
): Promise<string> => {
  try {
    console.log("updateLastDataLanguage called with data:", data);
    const lastTemplate = await getLastPromptTemplate();
    if (!lastTemplate) {
      throw new Error("No template found to update");
    }

    const db = await openDB();
    const tx = db.transaction("PromptTemplate", "readwrite");
    const store = tx.objectStore("PromptTemplate");

    return new Promise((resolve, reject) => {
      const getRequest = store.get(lastTemplate.id);

      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        const putRequest = store.put({
          ...existingData,
          image_prompt: data.image_prompt,
          updated_date: new Date().toLocaleString()
        });

        putRequest.onsuccess = () => {
          console.log("Language update success:", putRequest.result);
          resolve(putRequest.result.toString());
        };
        putRequest.onerror = () => {
          console.error("Language update error:", putRequest.error);
          reject(putRequest.error);
        };
      };

      getRequest.onerror = () => reject(getRequest.error);
    });
  } catch (error) {
    console.error("Error in updateLastDataLanguage:", error);
    throw error;
  }
};
