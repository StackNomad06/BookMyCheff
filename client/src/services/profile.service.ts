import { api } from "@/lib/api";
import type { User } from "@/types";

export async function getProfile(): Promise<{ data: User & { bio?: string } }> {
  const { data } = await api.get("/profile");
  return data;
}

export async function updateProfile(input: { name?: string; phone?: string; location?: string; bio?: string }): Promise<{ data: User }> {
  const { data } = await api.patch("/profile", input);
  return data;
}

export async function changePassword(currentPassword: string, newPassword: string): Promise<{ message: string }> {
  const { data } = await api.post("/profile/change-password", {
    currentPassword,
    newPassword,
    newPasswordConfirmation: newPassword,
  });
  return data;
}

export async function deleteAccount(): Promise<{ message: string }> {
  const { data } = await api.delete("/profile");
  return data;
}
