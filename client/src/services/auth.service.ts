import { api, setToken, clearToken } from "@/lib/api";
import type { User, UserRole } from "@/types";

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: User;
}

export interface RegisterResponse {
  message: string;
  email: string;
  otpExpiresIn: number;
}

export async function login(email: string, password: string, role: UserRole): Promise<LoginResponse> {
  const { data } = await api.post("/auth/login", { email, password, role });
  setToken(data.accessToken);
  return data;
}

export async function register(
  name: string,
  email: string,
  password: string,
  role: UserRole,
): Promise<RegisterResponse> {
  const { data } = await api.post("/auth/register", {
    name,
    email,
    password,
    passwordConfirmation: password,
    role,
    acceptTerms: true,
  });
  return data;
}

export async function verifyOtp(email: string, code: string): Promise<LoginResponse> {
  const { data } = await api.post("/auth/verify-otp", { email, code });
  setToken(data.accessToken);
  return data;
}

export async function resendOtp(email: string): Promise<{ message: string; otpExpiresIn: number }> {
  const { data } = await api.post("/auth/resend-otp", { email });
  return data;
}

export async function refreshToken(token: string): Promise<{ accessToken: string; expiresIn: number }> {
  const { data } = await api.post("/auth/refresh", { refreshToken: token });
  return data;
}

export async function logout(): Promise<void> {
  try {
    await api.post("/auth/logout");
  } finally {
    clearToken();
  }
}

export async function forgotPassword(email: string): Promise<{ message: string }> {
  const { data } = await api.post("/auth/forgot-password", { email });
  return data;
}

export async function resetPassword(token: string, password: string): Promise<{ message: string }> {
  const { data } = await api.post("/auth/reset-password", {
    token,
    password,
    passwordConfirmation: password,
  });
  return data;
}
