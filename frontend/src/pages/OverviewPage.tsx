import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Eye,
  FileEdit,
  FileText,
  Loader2,
} from "lucide-react";
import { Link, useOutletContext } from "react-router-dom";
import { BlogPerformanceChart } from "@/components/BlogPerformanceChart";
import { QuickActions } from "@/components/QuickActions";
import { RecentActivity } from "@/components/RecentActivity";
import { StatCard } from "@/components/StatCard";
import { SystemStatusBanner } from "@/components/SystemStatusBanner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type DashboardOutletContext } from "@/layouts/DashboardLayout";
import {
  fetchAnalyticsOverview,
  fetchBlogPerformance,
  fetchRecentActivity,
  type AnalyticsOverview,
  type BlogPerformanceItem,
  type RealActivityItem,
} from "@/services/analyticsService";
import { extractApiErrorMessage } from "@/services/authService";
import { fetchMyBlogs, type BlogPost } from "@/services/blogService";

export function OverviewPage() {
  const { searchQuery } = useOutletContext<DashboardOutletContext>();

  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [performance, setPerformance] = useState<BlogPerformanceItem[]>([]);
  const [activities, setActivities] = useState<RealActivityItem[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, perf, act, myBlogs] = await Promise.all([
        fetchAnalyticsOverview(),
        fetchBlogPerformance(),
        fetchRecentActivity(8),
        fetchMyBlogs(),
      ]);
      setOverview(ov);
      setPerformance(perf);
      setActivities(act);
      setBlogs(myBlogs);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load dashboard data."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDashboard();
  }, [loadDashboard]);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBlogs = (
    normalizedQuery
      ? blogs.filter(
          (b) =>
            b.title.toLowerCase().includes(normalizedQuery) ||
            (b.category?.name ?? "").toLowerCase().includes(normalizedQuery)
        )
      : blogs
  ).slice(0, 5);

  return (
    <div className="space-y-6">
      <SystemStatusBanner />

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadDashboard()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 py-14 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
            Loading workspace analytics...
          </CardContent>
        </Card>
      ) : (
        <>
          <section
            aria-label="Key statistics"
            className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4"
          >
            <StatCard
              label="Total Posts"
              value={String(overview?.total_blogs ?? 0)}
              change={`${overview?.total_likes ?? 0} likes`}
              trend="up"
              helperText="across your articles"
              icon={FileText}
            />
            <StatCard
              label="Published Posts"
              value={String(overview?.published_blogs ?? 0)}
              change={`${overview?.total_comments ?? 0} comments`}
              trend="up"
              helperText="live on InkFlow"
              icon={CheckCircle2}
            />
            <StatCard
              label="Drafts"
              value={String(overview?.draft_blogs ?? 0)}
              change="Private"
              trend="neutral"
              helperText="visible only to you"
              icon={FileEdit}
            />
            <StatCard
              label="Total Views"
              value={(overview?.total_views ?? 0).toLocaleString()}
              change={`${overview?.published_blogs ?? 0} live`}
              trend="up"
              helperText="across published posts"
              icon={Eye}
            />
          </section>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="space-y-6 xl:col-span-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <div>
                    <CardTitle>Recent Blogs</CardTitle>
                    <CardDescription>
                      Your latest articles and drafts from MySQL.
                    </CardDescription>
                  </div>
                  <Link
                    to="/blogs"
                    className="text-xs font-medium text-violet-600 hover:text-violet-700"
                  >
                    View all →
                  </Link>
                </CardHeader>

                <CardContent className="p-0">
                  {filteredBlogs.length === 0 ? (
                    <div className="px-5 py-10 text-center text-sm text-slate-500">
                      {normalizedQuery
                        ? "No blog posts match your search."
                        : "You haven't created any blogs yet."}
                    </div>
                  ) : (
                    <div className="divide-y divide-slate-100">
                      {filteredBlogs.map((blog) => (
                        <div
                          key={blog.id}
                          className="flex items-center justify-between gap-4 px-5 py-3.5 hover:bg-slate-50/70"
                        >
                          <div className="min-w-0">
                            <Link
                              to={`/blogs/${blog.id}`}
                              className="block truncate text-sm font-medium text-slate-900 hover:text-violet-700"
                            >
                              {blog.title}
                            </Link>
                            <p className="mt-0.5 text-xs text-slate-400">
                              {blog.category?.name ?? "Uncategorized"} • Updated{" "}
                              {new Date(blog.updated_at).toLocaleDateString()}
                            </p>
                          </div>

                          <Badge
                            variant={
                              blog.status === "published"
                                ? "success"
                                : "secondary"
                            }
                          >
                            {blog.status === "published" ? "Published" : "Draft"}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <BlogPerformanceChart items={performance} />
            </div>

            <div className="space-y-6">
              <QuickActions />
              <RecentActivity activities={activities} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
