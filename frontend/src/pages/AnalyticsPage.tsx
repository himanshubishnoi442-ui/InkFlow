import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  FileText,
  Heart,
  Loader2,
  MessageSquare,
} from "lucide-react";
import { BlogPerformanceChart } from "@/components/BlogPerformanceChart";
import { RecentActivity } from "@/components/RecentActivity";
import { StatCard } from "@/components/StatCard";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  fetchAnalyticsOverview,
  fetchBlogPerformance,
  fetchRecentActivity,
  type AnalyticsOverview,
  type BlogPerformanceItem,
  type RealActivityItem,
} from "@/services/analyticsService";
import { extractApiErrorMessage } from "@/services/authService";

export function AnalyticsPage() {
  const [overview, setOverview] = useState<AnalyticsOverview | null>(null);
  const [performance, setPerformance] = useState<BlogPerformanceItem[]>([]);
  const [activities, setActivities] = useState<RealActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [ov, perf, act] = await Promise.all([
        fetchAnalyticsOverview(),
        fetchBlogPerformance(),
        fetchRecentActivity(10),
      ]);
      setOverview(ov);
      setPerformance(perf);
      setActivities(act);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load analytics."));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadAnalytics();
  }, [loadAnalytics]);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold tracking-tight text-slate-900">
          Analytics
        </h2>
        <p className="text-sm text-slate-500">
          Real-time engagement metrics across your InkFlow publications.
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadAnalytics()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 py-14 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
            Loading analytics...
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              label="Total Blogs"
              value={String(overview?.total_blogs ?? 0)}
              change={`${overview?.published_blogs ?? 0} published`}
              trend="up"
              helperText={`${overview?.draft_blogs ?? 0} drafts`}
              icon={FileText}
            />
            <StatCard
              label="Total Views"
              value={(overview?.total_views ?? 0).toLocaleString()}
              change="Cumulative"
              trend="up"
              helperText="across all blogs"
              icon={Eye}
            />
            <StatCard
              label="Total Likes"
              value={String(overview?.total_likes ?? 0)}
              change="Readers"
              trend="up"
              helperText="on your posts"
              icon={Heart}
            />
            <StatCard
              label="Total Comments"
              value={String(overview?.total_comments ?? 0)}
              change="Discussions"
              trend="up"
              helperText="on your posts"
              icon={MessageSquare}
            />
          </div>

          <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
            <div className="xl:col-span-2">
              <BlogPerformanceChart items={performance} />
            </div>
            <div>
              <RecentActivity activities={activities} />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
