import { api } from "@/lib/api";

export async function getTestimonials(): Promise<{ data: { id: string; name: string; role: string; avatar: string; rating: number; quote: string }[] }> {
  const { data } = await api.get("/testimonials");
  return data;
}

export async function getFaqs(): Promise<{ data: { id: string; question: string; answer: string }[] }> {
  const { data } = await api.get("/faqs");
  return data;
}

export async function contact(name: string, email: string, subject: string, message: string): Promise<{ message: string }> {
  const { data } = await api.post("/contact", { name, email, subject, message });
  return data;
}
