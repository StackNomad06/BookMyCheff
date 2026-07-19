import { api } from "@/lib/api";
import type { Booking, BookingStatus } from "@/types";

interface BookingListResponse {
  data: Booking[];
  meta: { total: number; upcoming: number; completed: number; cancelled: number };
}

export interface CreateBookingInput {
  chefId: string;
  packageId: string;
  eventType: string;
  date: string;
  time: string;
  guests: number;
  address: { street: string; city: string; state?: string; zip: string };
  specialRequirements?: string;
}

export async function getBookings(status?: string): Promise<BookingListResponse> {
  const { data } = await api.get("/bookings", { params: status ? { status } : {} });
  return data;
}

export async function getBookingById(id: string): Promise<{ data: Booking }> {
  const { data } = await api.get(`/bookings/${id}`);
  return data;
}

export async function createBooking(input: CreateBookingInput): Promise<{ id: string; status: string; total: number; message: string }> {
  const { data } = await api.post("/bookings", input);
  return data;
}

export async function cancelBooking(id: string, reason?: string): Promise<{ id: string; status: string; refundAmount: number; message: string }> {
  const { data } = await api.patch(`/bookings/${id}/cancel`, { reason });
  return data;
}
