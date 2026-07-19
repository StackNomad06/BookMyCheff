import { api } from "@/lib/api";
import type { Review } from "@/types";

interface ReviewListResponse {
  data: Review[];
}

export async function getMyReviews(): Promise<ReviewListResponse> {
  const { data } = await api.get("/reviews");
  return data;
}

export async function createReview(bookingId: string, rating: number, comment: string): Promise<{ id: string; message: string }> {
  const { data } = await api.post("/reviews", { bookingId, rating, comment });
  return data;
}
