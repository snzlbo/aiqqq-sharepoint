import { openDB } from "./index.ts";
import type {
  Generation,
  CreateGenerationDto,
  UpdateGenerationDto
} from "../types/index.ts";
import { getBannersByGenerationId } from "./banner.ts";

export const insertGeneration = async (
  data: CreateGenerationDto
): Promise<number> => {
  const db = await openDB();
  const tx = db.transaction("Generation", "readwrite");
  const store = tx.objectStore("Generation");

  return new Promise((resolve, reject) => {
    const request = store.add({
      ...data,
      created_date: new Date().toLocaleString()
    });

    request.onsuccess = () => resolve(request.result as number);
    request.onerror = () => reject(request.error);
  });
};

export const getGenerationById = async (
  id: number
): Promise<Generation | null> => {
  const db = await openDB();
  const req = db.transaction("Generation").objectStore("Generation").get(id);
  return await new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
};

export const listGenerations = async () => {
  try {
    const db = await openDB();
    const tx = db.transaction("Generation", "readonly");
    const store = tx.objectStore("Generation");

    const generations = await new Promise<Generation[]>((resolve, reject) => {
      const request = store.getAll();
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });

    const generationsWithBanners = await Promise.all(
      generations.map(async (generation) => {
        let banners = await getBannersByGenerationId(generation.id);

        banners = banners.sort((a, b) => {
          if (a.image_generated && !b.image_generated) return -1;
          if (!a.image_generated && b.image_generated) return 1;

          const dateA = new Date(a.updated_date).getTime();
          const dateB = new Date(b.updated_date).getTime();
          return dateB - dateA;
        });

        return {
          ...generation,
          banners
        };
      })
    );

    const generationsWithNonEmptyBanners = generationsWithBanners.filter(
      (generation) => generation.banners.length > 0
    );

    const sortedGenerations = generationsWithNonEmptyBanners.sort((a, b) => {
      const hasImageFileA = a.banners.some((banner) => banner.image_generated);
      const hasImageFileB = b.banners.some((banner) => banner.image_generated);

      if (hasImageFileA && !hasImageFileB) return -1;
      if (!hasImageFileA && hasImageFileB) return 1;

      const latestUpdateA = Math.max(
        ...a.banners.map((banner) => new Date(banner.updated_date).getTime())
      );
      const latestUpdateB = Math.max(
        ...b.banners.map((banner) => new Date(banner.updated_date).getTime())
      );
      return latestUpdateB - latestUpdateA;
    });

    return sortedGenerations;
  } catch (error) {
    console.error("Error in listGenerations:", error);
    throw error;
  }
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

//ashiglagdah magadlaltai function uud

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

export const deleteAllGenerations = async (): Promise<boolean> => {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const req = db
      .transaction("Generation", "readwrite")
      .objectStore("Generation")
      .clear();
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
};
