import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Globe,
  Loader2,
  Lock,
  PenSquare,
  Trash2,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { extractApiErrorMessage } from "@/services/authService";
import {
  deleteBlog,
  fetchBlogById,
  updateBlog,
  type BlogPost,
  type BlogStatus,
} from "@/services/blogService";

export function BlogDetailPage() {
  const { blogId } = useParams<{ blogId: string }>();
  const navigate = useNavigate();

  const [blog, setBlog] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [confirmStatusChange, setConfirmStatusChange] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  useEffect(() => {
    if (!blogId) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchBlogById(blogId);
        if (active) setBlog(data);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Unable to load this blog post.")
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [blogId]);

  const handleToggleStatus = async () => {
    if (!blog) return;
    const nextStatus: BlogStatus =
      blog.status === "published" ? "draft" : "published";
    setUpdatingStatus(true);
    setError(null);
    try {
      const updated = await updateBlog(blog.id, { status: nextStatus });
      setBlog(updated);
      setConfirmStatusChange(false);
    } catch (err) {
      setError(
        extractApiErrorMessage(err, "Failed to update publication status.")
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleDelete = async () => {
    if (!blogId) return;
    setDeleting(true);
    setError(null);
    try {
      await deleteBlog(blogId);
      navigate("/blogs", { replace: true });
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to delete blog post."));
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center gap-3 py-14 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
          Loading article...
        </CardContent>
      </Card>
    );
  }

  if (error && !blog) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => navigate("/blogs")}>
          <ArrowLeft className="h-4 w-4" />
          Back to My Blogs
        </Button>
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error || "Blog post not found."}</span>
        </div>
      </div>
    );
  }

  if (!blog) return null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <Button variant="outline" onClick={() => navigate("/blogs")}>
          <ArrowLeft className="h-4 w-4" />
          Back to My Blogs
        </Button>

        <div className="flex flex-wrap items-center gap-2">
          {confirmStatusChange ? (
            <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5">
              <span className="text-xs font-medium text-violet-900">
                {blog.status === "published"
                  ? "Unpublish to draft?"
                  : "Publish publicly?"}
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={updatingStatus}
                onClick={() => setConfirmStatusChange(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={updatingStatus}
                onClick={() => void handleToggleStatus()}
              >
                {updatingStatus ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  "Confirm"
                )}
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => setConfirmStatusChange(true)}
            >
              {blog.status === "published" ? (
                <>
                  <Lock className="h-4 w-4" />
                  Unpublish
                </>
              ) : (
                <>
                  <Globe className="h-4 w-4" />
                  Publish
                </>
              )}
            </Button>
          )}

          <Button
            variant="outline"
            onClick={() => navigate(`/blogs/${blog.id}/edit`)}
          >
            <PenSquare className="h-4 w-4" />
            Edit
          </Button>

          {confirmDelete ? (
            <div className="flex items-center gap-2">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setConfirmDelete(false)}
                disabled={deleting}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                onClick={() => void handleDelete()}
                disabled={deleting}
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                {deleting ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Confirm Delete"
                )}
              </Button>
            </div>
          ) : (
            <Button
              variant="outline"
              onClick={() => setConfirmDelete(true)}
              className="text-rose-600 hover:bg-rose-50 hover:text-rose-700"
            >
              <Trash2 className="h-4 w-4" />
              Delete
            </Button>
          )}
        </div>
      </div>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <Card>
        <CardHeader className="space-y-3 border-b border-slate-100 pb-5">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge
              variant={blog.status === "published" ? "success" : "secondary"}
            >
              {blog.status === "published" ? "Published" : "Draft"}
            </Badge>
            {blog.category && (
              <Badge variant="default">{blog.category.name}</Badge>
            )}
            <span className="text-xs text-slate-400">
              Created {new Date(blog.created_at).toLocaleDateString()} • Updated{" "}
              {new Date(blog.updated_at).toLocaleString()}
            </span>
            {blog.status === "published" && (
              <Link
                to={`/explore/${blog.slug}`}
                className="text-xs font-medium text-violet-600 hover:text-violet-700"
              >
                View public page →
              </Link>
            )}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            {blog.title}
          </h1>
          {blog.excerpt && (
            <p className="text-sm text-slate-500">{blog.excerpt}</p>
          )}
        </CardHeader>

        <CardContent className="pt-6">
          <div
            className="inkflow-prose text-sm"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />
        </CardContent>
      </Card>
    </div>
  );
}
