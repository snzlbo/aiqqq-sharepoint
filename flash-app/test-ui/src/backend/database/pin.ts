import { addDataWithFK, openDB } from "./index.ts";
import type {
  Pin,
  UpdatePinDto,
  Banner,
  CreatePinDto,
  UnPinDto
} from "../types/index.ts";

export const addPin = async (bannerId: CreatePinDto) => {
  try {
    const pinData = {
      banner_id: bannerId,
      created_date: new Date().toLocaleString()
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
          updated_date: existingData.created_date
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

export const deletePin = async (data: UnPinDto): Promise<boolean> => {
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
    let pinned_banners_count = 0;
    await Promise.all(
      pins.map(async (pin) => {
        await new Promise<void>((resolve, reject) => {
          if (pin.banner_id) {
            pinned_banners_count += 1;
          }
          const deleteBannerRequest = bannerStore.delete(pin.banner_id);

          deleteBannerRequest.onsuccess = () => resolve();
          deleteBannerRequest.onerror = () => reject(deleteBannerRequest.error);
        });

        await new Promise<void>((resolve, reject) => {
          const deletePinRequest = pinStore.delete(pin.id);
          deletePinRequest.onsuccess = () => resolve();
          deletePinRequest.onerror = () => reject(deletePinRequest.error);
        });
        console.log("Delete pinned banner :", pinned_banners_count);
        return pinned_banners_count;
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

    const pins = await new Promise<Pin[]>((resolve, reject) => {
      const request = pinStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
    const pinnedBannerIds = new Set(pins.map((pin) => pin.banner_id));

    const banners = await new Promise<Banner[]>((resolve, reject) => {
      const request = bannerStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    const bannersToDelete = banners.filter(
      (banner) => !pinnedBannerIds.has(banner.id)
    );

    const generationMap = new Map();
    bannersToDelete.forEach((banner) => {
      if (!generationMap.has(banner.generation_id)) {
        generationMap.set(banner.generation_id, true);
      }
    });
    let not_pinned_banners_count = 0;
    await Promise.all(
      bannersToDelete.map(async (banner) => {
        await new Promise<void>((resolve, reject) => {
          if (banner.id) {
            not_pinned_banners_count += 1;
          }
          const deleteBannerRequest = bannerStore.delete(banner.id);
          deleteBannerRequest.onsuccess = () => resolve();
          deleteBannerRequest.onerror = () => reject(deleteBannerRequest.error);
        });
        console.log("Delete not pinned banner :", not_pinned_banners_count);
        return not_pinned_banners_count;
      })
    );

    const remainingBanners = banners.filter((banner) =>
      pinnedBannerIds.has(banner.id)
    );
    const generationsToKeep = new Set(
      remainingBanners.map((banner) => banner.generation_id)
    );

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
                type: "image/png"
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
