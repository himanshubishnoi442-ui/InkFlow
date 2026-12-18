import { apiClient } from "@/services/apiClient";

export interface AnalyticsOverview {
  total_blogs: number;
  published_blogs: number;
  draft_blogs: number;
  total_views: number;
  total_likes: number;
  total_comments: number;
}

export interface BlogPerformanceItem {
  blog_id: number;
  title: string;
  slug: string;
  status: string;
  views: number;
  likes: number;
  comments: number;
  updated_at: string;
}

export interface RealActivityItem {
  id: string;
  type: "create" | "publish" | "like" | "comment";
  action: string;
  target: string;
  actor: string | null;
  timestamp: string;
}

export async function fetchAnalyticsOverview(): Promise<AnalyticsOverview> {
  const { data } = await apiClient.get<AnalyticsOverview>(
    "/api/analytics/overview"
  );
  return data;
}

export async function fetchBlogPerformance(): Promise<BlogPerformanceItem[]> {
  const { data } = await apiClient.get<BlogPerformanceItem[]>(
    "/api/analytics/blog-performance"
  );
  return data;
}

export async function fetchRecentActivity(
  limit = 10
): Promise<RealActivityItem[]> {
  const { data } = await apiClient.get<RealActivityItem[]>(
    "/api/analytics/recent-activity",
    { params: { limit } }
  );
  return data;
}
