import { openDB, addDataWithFK } from "./base.ts";
import type {
  Banner,
  CreateBannerDto,
  UpdateBannerDto
} from "../types/types.ts";

export const insertBanner = async (data: CreateBannerDto): Promise<number> => {
  return addDataWithFK(
    "Banner",
    {
      ...data,
      created_date: new Date().toISOString()
    },
    { store: "Generation", key: "generation_id" }
  );
};

export const getBannerById = async (id: number): Promise<Banner | null> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db.transaction("Banner").objectStore("Banner").get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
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

export const deleteBanner = async (id: number): Promise<boolean> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const delReq = db
      .transaction("Banner", "readwrite")
      .objectStore("Banner")
      .delete(id);
    delReq.onsuccess = () => resolve(true);
    delReq.onerror = () => reject(delReq.error);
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
      // Convert ArrayBuffer to Blob for each banner
      const banners = request.result.map((banner) => ({
        ...banner,
        image_file: new Blob([banner.image_file], { type: "image/png" })
      }));
      resolve(banners);
    };
    request.onerror = () => reject(request.error);
  });
};
