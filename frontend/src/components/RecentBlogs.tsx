import { ArrowUpRight, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { type BlogPostSummary, type BlogStatus } from "@/data/mockDashboardData";

interface RecentBlogsProps {
  blogs: BlogPostSummary[];
}

const STATUS_BADGE_MAP: Record<
  BlogStatus,
  { label: string; variant: "success" | "secondary" | "warning" }
> = {
  published: { label: "Published", variant: "success" },
  draft: { label: "Draft", variant: "secondary" },
  scheduled: { label: "Scheduled", variant: "warning" },
};

export function RecentBlogs({ blogs }: RecentBlogsProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
        <div>
          <CardTitle>Recent Blogs</CardTitle>
          <CardDescription>
            Manage your latest articles, drafts, and scheduled posts.
          </CardDescription>
        </div>
        <Link
          to="/blogs"
          className="inline-flex items-center gap-1 text-xs font-medium text-violet-600 hover:text-violet-700"
        >
          View all
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </CardHeader>

      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-y border-slate-100 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">Title</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Views</th>
                <th className="px-5 py-3 text-right">Updated</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {blogs.length === 0 ? (
                <tr>
                  <td
                    colSpan={5}
                    className="px-5 py-8 text-center text-sm text-slate-500"
                  >
                    No blog posts match your search.
                  </td>
                </tr>
              ) : (
                blogs.map((blog) => {
                  const statusConfig = STATUS_BADGE_MAP[blog.status];
                  return (
                    <tr
                      key={blog.id}
                      className="transition-colors hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-medium text-slate-900 line-clamp-1">
                          {blog.title}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-400">
                          {blog.readTime}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-xs font-medium text-slate-600">
                        {blog.category}
                      </td>
                      <td className="px-4 py-3.5">
                        <Badge variant={statusConfig.variant}>
                          {statusConfig.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3.5 text-right text-xs font-medium text-slate-700">
                        <span className="inline-flex items-center gap-1">
                          <Eye className="h-3.5 w-3.5 text-slate-400" />
                          {blog.views.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right text-xs text-slate-500">
                        {blog.updatedAt}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
