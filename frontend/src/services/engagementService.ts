import { apiClient } from "@/services/apiClient";
import { type PublicAuthor } from "@/services/publicBlogService";

export interface LikeStatus {
  blog_id: number;
  likes_count: number;
  liked_by_current_user: boolean;
}

export interface BlogComment {
  id: number;
  blog_id: number;
  user_id: number;
  content: string;
  created_at: string;
  updated_at: string;
  author: PublicAuthor;
}

export async function fetchBlogLikes(blogId: number): Promise<LikeStatus> {
  const { data } = await apiClient.get<LikeStatus>(
    `/api/blogs/${blogId}/likes`
  );
  return data;
}

export async function likeBlog(blogId: number): Promise<LikeStatus> {
  const { data } = await apiClient.post<LikeStatus>(
    `/api/blogs/${blogId}/like`
  );
  return data;
}

export async function unlikeBlog(blogId: number): Promise<LikeStatus> {
  const { data } = await apiClient.delete<LikeStatus>(
    `/api/blogs/${blogId}/like`
  );
  return data;
}

export async function fetchBlogComments(
  blogId: number
): Promise<BlogComment[]> {
  const { data } = await apiClient.get<BlogComment[]>(
    `/api/blogs/${blogId}/comments`
  );
  return data;
}

export async function createBlogComment(
  blogId: number,
  content: string
): Promise<BlogComment> {
  const { data } = await apiClient.post<BlogComment>(
    `/api/blogs/${blogId}/comments`,
    { content }
  );
  return data;
}

export async function updateBlogComment(
  commentId: number,
  content: string
): Promise<BlogComment> {
  const { data } = await apiClient.put<BlogComment>(
    `/api/comments/${commentId}`,
    { content }
  );
  return data;
}

export async function deleteBlogComment(commentId: number): Promise<void> {
  await apiClient.delete(`/api/comments/${commentId}`);
}
