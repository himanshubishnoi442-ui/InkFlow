import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  Eye,
  FileText,
  Globe,
  Loader2,
  Lock,
  PenSquare,
  Plus,
  Trash2,
} from "lucide-react";
import { Link, useNavigate, useOutletContext } from "react-router-dom";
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
import { extractApiErrorMessage } from "@/services/authService";
import {
  deleteBlog,
  fetchMyBlogs,
  updateBlog,
  type BlogPost,
  type BlogStatus,
} from "@/services/blogService";

const FILTERS: Array<{ label: string; value: BlogStatus | "all" }> = [
  { label: "All", value: "all" },
  { label: "Published", value: "published" },
  { label: "Drafts", value: "draft" },
];

export function MyBlogsPage() {
  const navigate = useNavigate();
  const { searchQuery } = useOutletContext<DashboardOutletContext>();

  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [statusFilter, setStatusFilter] = useState<BlogStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [confirmPublishId, setConfirmPublishId] = useState<number | null>(null);
  const [updatingStatusId, setUpdatingStatusId] = useState<number | null>(null);

  const loadBlogs = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchMyBlogs(
        statusFilter === "all" ? undefined : statusFilter
      );
      setBlogs(data);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load your blogs."));
    } finally {
      setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    void loadBlogs();
  }, [loadBlogs]);

  const handleToggleStatus = async (blog: BlogPost) => {
    const nextStatus: BlogStatus =
      blog.status === "published" ? "draft" : "published";
    setUpdatingStatusId(blog.id);
    setError(null);
    try {
      const updated = await updateBlog(blog.id, { status: nextStatus });
      setBlogs((prev) =>
        statusFilter === "all"
          ? prev.map((item) => (item.id === blog.id ? updated : item))
          : prev.filter((item) => item.id !== blog.id)
      );
      setConfirmPublishId(null);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, "Failed to update publication status.")
      );
    } finally {
      setUpdatingStatusId(null);
    }
  };

  const handleDelete = async (blogId: number) => {
    setDeletingId(blogId);
    setError(null);
    try {
      await deleteBlog(blogId);
      setBlogs((prev) => prev.filter((item) => item.id !== blogId));
      setConfirmDeleteId(null);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to delete blog post."));
    } finally {
      setDeletingId(null);
    }
  };

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredBlogs = normalizedQuery
    ? blogs.filter(
        (blog) =>
          blog.title.toLowerCase().includes(normalizedQuery) ||
          (blog.excerpt ?? "").toLowerCase().includes(normalizedQuery)
      )
    : blogs;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold tracking-tight text-slate-900">
            My Blogs
          </h2>
          <p className="text-sm text-slate-500">
            Create, edit, publish, and manage your articles.
          </p>
        </div>

        <Button onClick={() => navigate("/write")}>
          <Plus className="h-4 w-4" />
          New Blog
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {FILTERS.map((filter) => (
          <Button
            key={filter.value}
            size="sm"
            variant={statusFilter === filter.value ? "default" : "outline"}
            onClick={() => setStatusFilter(filter.value)}
          >
            {filter.label}
          </Button>
        ))}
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
          <Button
            variant="outline"
            size="sm"
            onClick={() => void loadBlogs()}
          >
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 py-14 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
            Loading your blogs...
          </CardContent>
        </Card>
      ) : filteredBlogs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <FileText className="h-6 w-6" />
            </div>
            <h3 className="mt-4 text-base font-semibold text-slate-900">
              {normalizedQuery
                ? "No blogs match your search"
                : "No blog posts yet"}
            </h3>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {normalizedQuery
                ? "Try clearing your search filter or switching tabs."
                : "Start writing your first article or save a draft to see it here."}
            </p>
            {!normalizedQuery && (
              <Button className="mt-5" onClick={() => navigate("/write")}>
                <Plus className="h-4 w-4" />
                Write Your First Blog
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle>Your Articles</CardTitle>
            <CardDescription>
              {filteredBlogs.length}{" "}
              {filteredBlogs.length === 1 ? "post" : "posts"} shown
            </CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-slate-100 p-0">
            {filteredBlogs.map((blog) => (
              <div
                key={blog.id}
                className="flex flex-col justify-between gap-4 px-5 py-4 transition-colors hover:bg-slate-50/70 sm:flex-row sm:items-center"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      to={`/blogs/${blog.id}`}
                      className="text-sm font-semibold text-slate-900 hover:text-violet-700"
                    >
                      {blog.title}
                    </Link>
                    <Badge
                      variant={
                        blog.status === "published" ? "success" : "secondary"
                      }
                    >
                      {blog.status === "published" ? "Published" : "Draft"}
                    </Badge>
                    {blog.category && (
                      <Badge variant="default">{blog.category.name}</Badge>
                    )}
                  </div>

                  {blog.excerpt && (
                    <p className="line-clamp-1 text-xs text-slate-500">
                      {blog.excerpt}
                    </p>
                  )}

                  <p className="text-[11px] text-slate-400">
                    Updated {new Date(blog.updated_at).toLocaleString()}
                  </p>
                </div>

                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  {confirmPublishId === blog.id ? (
                    <div className="flex items-center gap-1.5 rounded-lg border border-violet-200 bg-violet-50 px-2 py-1">
                      <span className="text-xs font-medium text-violet-900">
                        {blog.status === "published"
                          ? "Unpublish?"
                          : "Publish?"}
                      </span>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setConfirmPublishId(null)}
                        disabled={updatingStatusId === blog.id}
                      >
                        No
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => void handleToggleStatus(blog)}
                        disabled={updatingStatusId === blog.id}
                      >
                        {updatingStatusId === blog.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Yes"
                        )}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setConfirmDeleteId(null);
                        setConfirmPublishId(blog.id);
                      }}
                    >
                      {blog.status === "published" ? (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Unpublish
                        </>
                      ) : (
                        <>
                          <Globe className="h-3.5 w-3.5" />
                          Publish
                        </>
                      )}
                    </Button>
                  )}

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/blogs/${blog.id}`)}
                  >
                    <Eye className="h-3.5 w-3.5" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/blogs/${blog.id}/edit`)}
                  >
                    <PenSquare className="h-3.5 w-3.5" />
                    Edit
                  </Button>

                  {confirmDeleteId === blog.id ? (
                    <div className="flex items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => setConfirmDeleteId(null)}
                        disabled={deletingId === blog.id}
                      >
                        Cancel
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => void handleDelete(blog.id)}
                        disabled={deletingId === blog.id}
                        className="bg-rose-600 text-white hover:bg-rose-700"
                      >
                        {deletingId === blog.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          "Confirm"
                        )}
                      </Button>
                    </div>
                  ) : (
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => {
                        setConfirmPublishId(null);
                        setConfirmDeleteId(blog.id);
                      }}
                      aria-label={`Delete ${blog.title}`}
                      title="Delete blog"
                      className="text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
