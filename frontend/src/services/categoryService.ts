import { apiClient } from "@/services/apiClient";

export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  created_at: string;
}

export interface CreateCategoryPayload {
  name: string;
  description?: string;
}

export async function fetchCategories(): Promise<Category[]> {
  const { data } = await apiClient.get<Category[]>("/api/categories");
  return data;
}

export async function createCategory(
  payload: CreateCategoryPayload
): Promise<Category> {
  const { data } = await apiClient.post<Category>("/api/categories", payload);
  return data;
}
