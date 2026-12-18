import axios from "axios";
import { apiClient } from "@/services/apiClient";

export interface AuthUser {
  id: number;
  username: string;
  email: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
  full_name?: string;
}

export interface AuthTokenResponse {
  access_token: string;
  token_type: string;
  user: AuthUser;
}

export async function loginRequest(
  payload: LoginPayload
): Promise<AuthTokenResponse> {
  const { data } = await apiClient.post<AuthTokenResponse>(
    "/api/auth/login",
    payload
  );
  return data;
}

export async function registerRequest(
  payload: RegisterPayload
): Promise<AuthTokenResponse> {
  const { data } = await apiClient.post<AuthTokenResponse>(
    "/api/auth/register",
    payload
  );
  return data;
}

export async function logoutRequest(): Promise<void> {
  await apiClient.post("/api/auth/logout");
}

export async function fetchCurrentUser(): Promise<AuthUser> {
  const { data } = await apiClient.get<AuthUser>("/api/auth/me");
  return data;
}

export function extractApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again."
): string {
  if (axios.isAxiosError(error)) {
    const detail = error.response?.data?.detail;
    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }
    if (Array.isArray(detail) && detail.length > 0) {
      const firstMsg = detail[0]?.msg;
      if (typeof firstMsg === "string") {
        return firstMsg;
      }
    }
    if (error.message && !error.response) {
      return "Unable to reach the server. Please verify the backend is running.";
    }
  }
  return fallback;
}
