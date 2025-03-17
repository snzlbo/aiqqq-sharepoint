import { addDataWithFK } from "./base.ts";

export const insertSearchHistory = async (
  search_query: string
): Promise<number | undefined> => {
  return await addDataWithFK("SearchHistory", {
    created_date: new Date().toISOString(),
    search_query
  });
};
