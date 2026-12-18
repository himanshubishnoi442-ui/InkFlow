import { apiClient } from "@/services/apiClient";
import { type Category } from "@/services/categoryService";

export interface PublicAuthor {
  id: number;
  username: string;
  full_name: string | null;
}

export interface PublicBlogSummary {
  id: number;
  title: string;
  slug: string;
  excerpt: string | null;
  status: string;
  published_at: string | null;
  views: number;
  created_at: string;
  updated_at: string;
  author: PublicAuthor;
  category: Category | null;
}

export interface PublicBlogDetail extends PublicBlogSummary {
  content: string;
}

export interface PaginatedPublicBlogsResponse {
  items: PublicBlogSummary[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export interface PublicAuthorBlogsResponse extends PaginatedPublicBlogsResponse {
  author: PublicAuthor;
}

export interface PublicBlogQueryParams {
  page?: number;
  page_size?: number;
  search?: string;
  category?: string;
}

export async function fetchPublicBlogs(
  params: PublicBlogQueryParams = {}
): Promise<PaginatedPublicBlogsResponse> {
  const { data } = await apiClient.get<PaginatedPublicBlogsResponse>(
    "/api/public/blogs",
    { params }
  );
  return data;
}

export async function fetchPublicBlogBySlug(
  slug: string
): Promise<PublicBlogDetail> {
  const { data } = await apiClient.get<PublicBlogDetail>(
    `/api/public/blogs/${encodeURIComponent(slug)}`
  );
  return data;
}

export async function fetchPublicAuthorBlogs(
  username: string,
  params: PublicBlogQueryParams = {}
): Promise<PublicAuthorBlogsResponse> {
  const { data } = await apiClient.get<PublicAuthorBlogsResponse>(
    `/api/public/authors/${encodeURIComponent(username)}/blogs`,
    { params }
  );
  return data;
}
