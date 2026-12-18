import { apiClient } from "@/services/apiClient";
import { type AuthUser } from "@/services/authService";

export interface PublicUserProfile {
  id: number;
  username: string;
  full_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  created_at: string;
  total_published_posts: number;
  total_likes_received: number;
}

export interface UpdateProfilePayload {
  full_name?: string | null;
  bio?: string | null;
  avatar_url?: string | null;
}

export async function fetchPublicUserProfile(
  username: string
): Promise<PublicUserProfile> {
  const { data } = await apiClient.get<PublicUserProfile>(
    `/api/users/${encodeURIComponent(username)}/profile`
  );
  return data;
}

export async function updateMyProfile(
  payload: UpdateProfilePayload
): Promise<AuthUser> {
  const { data } = await apiClient.put<AuthUser>(
    "/api/users/me/profile",
    payload
  );
  return data;
}
