import { api } from "@/lib/api";

interface FavoritesListResponse {
  data: { chefId: string; createdAt: string }[];
}

export async function getFavorites(): Promise<FavoritesListResponse> {
  const { data } = await api.get("/favorites");
  return data;
}

export async function addFavorite(chefId: string): Promise<{ message: string }> {
  const { data } = await api.post(`/favorites/${chefId}`);
  return data;
}

export async function removeFavorite(chefId: string): Promise<{ message: string }> {
  const { data } = await api.delete(`/favorites/${chefId}`);
  return data;
}
