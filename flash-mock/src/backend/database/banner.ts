import { openDB, addDataWithFK } from "./index.ts";
import type {
  Banner,
  CreateBannerDto,
  Pin,
  UpdateBannerDto
} from "../types/index.ts";

export const insertBanner = async (data: CreateBannerDto): Promise<number> => {
  return addDataWithFK(
    "Banner",
    {
      ...data,
      created_date: new Date().toLocaleString()
    },
    { store: "Generation", key: "generation_id" }
  );
};

export const getBannerById = async (id: any): Promise<Banner | null> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction("Banner").objectStore("Banner").get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
};

export const getBannersByGenerationId = async (
  generationId: number
): Promise<Banner[]> => {
  const db = await openDB();
  const tx = db.transaction("Banner", "readonly");
  const store = tx.objectStore("Banner");
  const index = store.index("generation_id");

  return new Promise((resolve, reject) => {
    const request = index.getAll(generationId);
    request.onsuccess = () => {
      const banners = request.result.map((banner) => ({
        ...banner,
        image_file: banner.image_file ? new Blob([banner.image_file], { type: "image/png" }) : null
      }));
      resolve(banners);
    };
    request.onerror = () => reject(request.error);
  });
};

export const listBanners = async () => {
  const db = await openDB();
  const tx = db.transaction("Banner", "readonly");
  const store = tx.objectStore("Banner");
  return new Promise((resolve, reject) => {
    const request = store.getAll();
    request.onsuccess = () => {
      const banners = request.result.map((banner) => ({
        ...banner,
        image_file: new Blob([banner.image_file], { type: "image/png" })
      }));
      resolve(banners);
    };
    request.onerror = () => reject(request.error);
  });
};

export const updateBanner = async (
  id: number,
  data: UpdateBannerDto
): Promise<boolean> => {
  const db = await openDB();
  const store = db.transaction("Banner", "readwrite").objectStore("Banner");
  return new Promise((resolve, reject) => {
    const getRequest = store.get(id);
    getRequest.onsuccess = () => {
      const putRequest = store.put({ ...getRequest.result, ...data });
      putRequest.onsuccess = () => resolve(true);
      putRequest.onerror = () => reject(putRequest.error);
    };
  });
};

export const deleteAllBanners = async () => {
  try {
    const db = await openDB();
    const tx = db.transaction(["Banner", "Generation", "Pin"], "readwrite");
    const bannerStore = tx.objectStore("Banner");
    const generationStore = tx.objectStore("Generation");
    const pinStore = tx.objectStore("Pin");
    
    const pins = await new Promise<Pin[]>((resolve, reject) => {
      const request = pinStore.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    await Promise.all(
      pins.map(async (pin) => {
        return new Promise<void>((resolve, reject) => {
          const deletePinRequest = pinStore.delete(pin.id);
          deletePinRequest.onsuccess = () => resolve();
          deletePinRequest.onerror = () => reject(deletePinRequest.error);
        });
      })
    );

    const banners = await new Promise<Banner[]>((resolve, reject) => {
      const request = bannerStore.getAll();
      request.onsuccess = () => {
        return resolve(request.result)
      };
      request.onerror = () => reject(request.error);
    });
    const generationMap = new Map();
    banners.forEach((banner) => {
      if (!generationMap.has(banner.generation_id)) {
        generationMap.set(banner.generation_id, true);
      }
    });

    await Promise.all(
      Array.from(generationMap.keys()).map(async (generationId) => {
        return new Promise<void>((resolve, reject) => {
          const deleteGenerationRequest = generationStore.delete(generationId);
          deleteGenerationRequest.onsuccess = () => resolve();
          deleteGenerationRequest.onerror = () =>
            reject(deleteGenerationRequest.error);
        });
      })
    );

    await Promise.all(
      banners.map(async (banner) => {
        return new Promise<void>((resolve, reject) => {
          const deleteBannerRequest = bannerStore.delete(banner.id);
          deleteBannerRequest.onsuccess = () => resolve();
          deleteBannerRequest.onerror = () => reject(deleteBannerRequest.error);
        });
      })
    );

    await Promise.all(
      banners.map(async (banner) => {
        return new Promise<void>((resolve, reject) => {
          const deleteBannerRequest = bannerStore.delete(banner.id);
          deleteBannerRequest.onsuccess = () => resolve();
          deleteBannerRequest.onerror = () => reject(deleteBannerRequest.error);
        });
      })
    );

    return true;
  } catch (error) {
    console.error("Error in deleteAllBanners:", error);
    throw error;
  }
};

export const deleteBanner = async (id: number): Promise<boolean> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db
      .transaction("Banner", "readwrite")
      .objectStore("Banner")
      .delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
};

export const countBanner = async (): Promise<number> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("Banner", "readonly");
    const store = transaction.objectStore("Banner");
    const countRequest = store.count();

    countRequest.onsuccess = () => {
      resolve(countRequest.result);
    };
    countRequest.onerror = () => {
      reject(countRequest.error);
    };
  });
}

export const countPinnedBanner = async (): Promise<number> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction("Pin", "readonly");
    const store = transaction.objectStore("Pin");
    const index = store.index("banner_id"); 

    let count = 0;
    let lastBannerId: number|undefined = undefined;

    index.openCursor().onsuccess = (event: any) => {
      const cursor = event.target.result;
      if (cursor) {
        if (cursor.key !== lastBannerId) {
          count++;
          lastBannerId = cursor.key;
        }
        cursor.continue();
      } else {
        resolve(count);
      }
    };
    index.openCursor().onerror = () => {
      reject(index.openCursor().error);
    };
  });
}