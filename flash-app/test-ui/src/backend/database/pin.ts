import { addDataWithFK, openDB } from "./base.ts";
import type {
  Pin,
  CreatePinDto,
  UpdatePinDto,
  getPinListDto
} from "src/backend/types/types.ts";

// Add a Pin with Foreign Key Check
const addPin = async (bannerId: number) => {
  try {
    const pinData = {
      banner_id: bannerId,
      created_date: new Date().toISOString()
    };

    const pinId = await addDataWithFK("Pin", pinData, {
      store: "Banner",
      key: "banner_id"
    });

    console.log("Pin added with ID:", pinId);
    return pinId;
  } catch (error) {
    console.error("Error adding pin:", error);
  }
};
const listPin = async () => {
  try {
  } catch (error) {
    console.error("Error getting pinned banner list:", error);
  }
};
const getPin = async (id: number): Promise<Pin | null> => {
  try {
    const db = await openDB();
    const tx = db.transaction("Pin", "readonly");
    const store = tx.objectStore("Pin");
    const request = store.get(id);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => {
        console.error("Error getting pin:", request.error);
        reject(request.error);
      };
    });
  } catch (error) {
    console.error("Error in getPin:", error);
    return null;
  }
};

const updatePin = async (id: number, data: UpdatePinDto): Promise<boolean> => {
  try {
    const db = await openDB();
    const tx = db.transaction("Pin", "readwrite");
    const store = tx.objectStore("Pin");
    const getRequest = store.get(id);

    return new Promise((resolve, reject) => {
      getRequest.onsuccess = () => {
        const existingData = getRequest.result;
        if (!existingData) {
          reject(new Error("Pin not found"));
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
    console.error("Error in updatePin:", error);
    return false;
  }
};

const deletePin = async (id: number): Promise<boolean> => {
  try {
    const db = await openDB();
    const tx = db.transaction("Pin", "readwrite");
    const store = tx.objectStore("Pin");
    const request = store.delete(id);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Error in deletePin:", error);
    return false;
  }
};

export { addPin, getPin, updatePin, deletePin, listPin };
