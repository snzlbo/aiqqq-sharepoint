import { addDataWithFK, openDB } from "./base.ts";
import type { Pin, CreatePinDto, UpdatePinDto } from "../types/types.ts";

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
const deleteAllPin = async () => {
  try {
    const db = await openDB();
    const tx = db.transaction("Pin", "readwrite");
    const store = tx.objectStore("Pin");
    const request = store.clear();
    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject();
    });
  } catch (error) {
    console.error("error in deleteAllPin:", error);
  }
};
const listPins = async () => {
  try {
    const db = await openDB();
    const tx = db.transaction(["Pin", "Banner"], "readonly");
    const pinStore = tx.objectStore("Pin");
    const bannerStore = tx.objectStore("Banner");

    // Get all pins
    const pins = await new Promise<Pin[]>((resolve, reject) => {
      const request = pinStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    // Get corresponding banners
    const banners = await Promise.all(
      pins.map(async (pin) => {
        const request = bannerStore.get(pin.banner_id);
        return new Promise((resolve, reject) => {
          request.onsuccess = () => {
            const banner = request.result;
            if (banner) {
              // Convert ArrayBuffer to Blob
              banner.image_file = new Blob([banner.image_file], {
                type: "image/png"
              });
              resolve({ ...banner, pin_id: pin.id });
            } else {
              resolve(null);
            }
          };
          request.onerror = () => reject(request.error);
        });
      })
    );

    return banners.filter(Boolean);
  } catch (error) {
    console.error("error in listPins:", error);
    throw error;
  }
};

export { addPin, getPin, updatePin, deletePin, deleteAllPin, listPins };
