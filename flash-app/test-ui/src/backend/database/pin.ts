import { addDataWithFK, openDB } from "./base.ts";
import type {
  Pin,
  UpdatePinDto,
  Banner,
  CreatePinDto,
  UnPinDto,
} from "../types/types.ts";

export const addPin = async (bannerId: CreatePinDto) => {
  try {
    const pinData = {
      banner_id: bannerId,
      created_date: new Date().toLocaleString(),
    };

    const pinId = await addDataWithFK("Pin", pinData, {
      store: "Banner",
      key: "banner_id",
    });

    console.log("Pin added with ID:", pinId);
    return pinId;
  } catch (error) {
    console.error("Error adding pin:", error);
  }
};

export const getPin = async (id: number): Promise<Pin | null> => {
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

export const updatePin = async (
  id: number,
  data: UpdatePinDto
): Promise<boolean> => {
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
          created_date: existingData.created_date,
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

export const unPin = async (data: UnPinDto): Promise<boolean> => {
  try {
    const db = await openDB();
    const tx = db.transaction("Pin", "readwrite");
    const store = tx.objectStore("Pin");
    const request = store.delete(data.pin_id);

    return new Promise((resolve, reject) => {
      request.onsuccess = () => resolve(true);
      request.onerror = () => reject(request.error);
    });
  } catch (error) {
    console.error("Error in deletePin:", error);
    return false;
  }
};

export const deleteAllPinnedBanners = async () => {
  try {
    const db = await openDB();

    const tx = db.transaction(["Pin", "Banner"], "readwrite");
    const pinStore = tx.objectStore("Pin");
    const bannerStore = tx.objectStore("Banner");

    const pins = await new Promise<Pin[]>((resolve, reject) => {
      const request = pinStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    await Promise.all(
      pins.map(async (pin) => {
        await new Promise<void>((resolve, reject) => {
          const deleteBannerRequest = bannerStore.delete(pin.banner_id);
          deleteBannerRequest.onsuccess = () => resolve();
          deleteBannerRequest.onerror = () => reject(deleteBannerRequest.error);
        });

        await new Promise<void>((resolve, reject) => {
          const deletePinRequest = pinStore.delete(pin.id);
          deletePinRequest.onsuccess = () => resolve();
          deletePinRequest.onerror = () => reject(deletePinRequest.error);
        });
      })
    );

    return true;
  } catch (error) {
    console.error("Error in deleteAllPinnedBanners:", error);
    throw error;
  }
};

export const deleteAllNotPinnedBanners = async (): Promise<boolean> => {
  try {
    const db = await openDB();
    const tx = db.transaction(["Pin", "Banner", "Generation"], "readwrite");
    const pinStore = tx.objectStore("Pin");
    const bannerStore = tx.objectStore("Banner");
    const generationStore = tx.objectStore("Generation");

    // Get all pinned banner IDs
    const pins = await new Promise<Pin[]>((resolve, reject) => {
      const request = pinStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const pinnedBannerIds = new Set(pins.map((pin) => pin.banner_id));

    // Get all banners
    const banners = await new Promise<Banner[]>((resolve, reject) => {
      const request = bannerStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    // Filter out banners that are not pinned
    const bannersToDelete = banners.filter(
      (banner) => !pinnedBannerIds.has(banner.id)
    );

    // Create a map of generation IDs to check which ones should be deleted
    const generationMap = new Map();
    bannersToDelete.forEach((banner) => {
      if (!generationMap.has(banner.generation_id)) {
        generationMap.set(banner.generation_id, true);
      }
    });

    // Delete the unpinned banners
    await Promise.all(
      bannersToDelete.map(async (banner) => {
        return new Promise<void>((resolve, reject) => {
          const deleteBannerRequest = bannerStore.delete(banner.id);
          deleteBannerRequest.onsuccess = () => resolve();
          deleteBannerRequest.onerror = () => reject(deleteBannerRequest.error);
        });
      })
    );

    // Check each generation if it still has any banners left
    const remainingBanners = banners.filter((banner) =>
      pinnedBannerIds.has(banner.id)
    );
    const generationsToKeep = new Set(
      remainingBanners.map((banner) => banner.generation_id)
    );

    // Delete generations that have no banners left
    await Promise.all(
      Array.from(generationMap.keys()).map(async (generationId) => {
        if (!generationsToKeep.has(generationId)) {
          return new Promise<void>((resolve, reject) => {
            const deleteGenerationRequest =
              generationStore.delete(generationId);
            deleteGenerationRequest.onsuccess = () => resolve();
            deleteGenerationRequest.onerror = () =>
              reject(deleteGenerationRequest.error);
          });
        }
      })
    );

    return true;
  } catch (error) {
    console.error("Error in deleteAllNotPinnedBanners:", error);
    throw error;
  }
};

export const listPins = async (): Promise<Banner[]> => {
  try {
    const db = await openDB();
    const tx = db.transaction(["Pin", "Banner"], "readonly");
    const pinStore = tx.objectStore("Pin");
    const bannerStore = tx.objectStore("Banner");

    const pins = await new Promise<Pin[]>((resolve, reject) => {
      const request = pinStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    const banners = await Promise.all(
      pins.map(async (pin) => {
        const request = bannerStore.get(pin.banner_id);
        return new Promise<Banner>((resolve, reject) => {
          request.onsuccess = () => {
            const banner = request.result;
            if (banner) {
              banner.image_file = new Blob([banner.image_file], {
                type: "image/png",
              });
              resolve({ ...banner, pin_id: pin.id });
            } else {
              reject(new Error("Banner not found"));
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
