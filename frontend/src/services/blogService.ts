import { apiClient } from "@/services/apiClient";
import { type Category } from "@/services/categoryService";

export type BlogStatus = "draft" | "published";

export interface BlogPost {
  id: number;
  user_id: number;
  category_id: number | null;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  status: BlogStatus;
  published_at: string | null;
  views: number;
  created_at: string;
  updated_at: string;
  category: Category | null;
}

export interface CreateBlogPayload {
  title: string;
  content: string;
  excerpt?: string;
  category_id?: number | null;
  status: BlogStatus;
}

export interface UpdateBlogPayload {
  title?: string;
  content?: string;
  excerpt?: string;
  category_id?: number | null;
  status?: BlogStatus;
}

export async function fetchMyBlogs(status?: BlogStatus): Promise<BlogPost[]> {
  const { data } = await apiClient.get<BlogPost[]>("/api/blogs", {
    params: status ? { status } : undefined,
  });
  return data;
}

export async function fetchBlogById(blogId: number | string): Promise<BlogPost> {
  const { data } = await apiClient.get<BlogPost>(`/api/blogs/${blogId}`);
  return data;
}

export async function createBlog(payload: CreateBlogPayload): Promise<BlogPost> {
  const { data } = await apiClient.post<BlogPost>("/api/blogs", payload);
  return data;
}

export async function updateBlog(
  blogId: number | string,
  payload: UpdateBlogPayload
): Promise<BlogPost> {
  const { data } = await apiClient.put<BlogPost>(`/api/blogs/${blogId}`, payload);
  return data;
}

export async function deleteBlog(blogId: number | string): Promise<void> {
  await apiClient.delete(`/api/blogs/${blogId}`);
}
