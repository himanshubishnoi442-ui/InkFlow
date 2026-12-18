import { BarChart3, Eye, Heart, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type BlogPerformanceItem } from "@/services/analyticsService";

interface BlogPerformanceChartProps {
  items: BlogPerformanceItem[];
}

export function BlogPerformanceChart({ items }: BlogPerformanceChartProps) {
  const topItems = items.slice(0, 6);
  const maxEngagement = Math.max(
    ...topItems.map((i) => i.views + i.likes * 10 + i.comments * 15),
    1
  );

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div>
          <CardTitle>Blog Performance</CardTitle>
          <CardDescription>
            Views, likes, and comments across your articles
          </CardDescription>
        </div>
        <BarChart3 className="h-4 w-4 text-violet-600" />
      </CardHeader>

      <CardContent>
        {topItems.length === 0 ? (
          <div className="py-8 text-center text-sm text-slate-500">
            Publish your first blog to start tracking engagement metrics.
          </div>
        ) : (
          <div className="space-y-4">
            {topItems.map((item) => {
              const score = item.views + item.likes * 10 + item.comments * 15;
              const widthPct = Math.max(6, Math.round((score / maxEngagement) * 100));

              return (
                <div key={item.blog_id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      <Link
                        to={`/blogs/${item.blog_id}`}
                        className="truncate text-sm font-medium text-slate-900 hover:text-violet-700"
                      >
                        {item.title}
                      </Link>
                      <Badge
                        variant={
                          item.status === "published" ? "success" : "secondary"
                        }
                      >
                        {item.status === "published" ? "Published" : "Draft"}
                      </Badge>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1" title="Views">
                        <Eye className="h-3.5 w-3.5 text-slate-400" />
                        {item.views}
                      </span>
                      <span className="inline-flex items-center gap-1" title="Likes">
                        <Heart className="h-3.5 w-3.5 text-rose-400" />
                        {item.likes}
                      </span>
                      <span className="inline-flex items-center gap-1" title="Comments">
                        <MessageSquare className="h-3.5 w-3.5 text-violet-500" />
                        {item.comments}
                      </span>
                    </div>
                  </div>

                  <div className="h-2 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-violet-600 transition-all duration-300"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
