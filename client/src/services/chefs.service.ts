import { api } from "@/lib/api";
import type { Chef, Review } from "@/types";

interface ChefListResponse {
  data: Chef[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
  facets: { cuisines: { name: string; count: number }[] };
}

interface ChefDetailResponse {
  data: Chef & { reviewStats: { average: number; total: number; distribution: Record<string, number> } };
}

interface ChefReviewsResponse {
  data: (Review & { reply: { text: string; createdAt: string } | null })[];
  pagination: { page: number; limit: number; total: number; totalPages: number };
}

export async function getChefs(params?: Record<string, any>): Promise<ChefListResponse> {
  const { data } = await api.get("/chefs", { params });
  return data;
}

export async function getChefById(id: string): Promise<ChefDetailResponse> {
  const { data } = await api.get(`/chefs/${id}`);
  return data;
}

export async function getChefReviews(chefId: string, page = 1, limit = 10): Promise<ChefReviewsResponse> {
  const { data } = await api.get(`/chefs/${chefId}/reviews`, { params: { page, limit } });
  return data;
}

export async function getCuisines(): Promise<{ data: { name: string }[] }> {
  const { data } = await api.get("/chefs/cuisines");
  return data;
}

export async function getEventTypes(): Promise<{ data: { name: string; description: string }[] }> {
  const { data } = await api.get("/chefs/event-types");
  return data;
}
