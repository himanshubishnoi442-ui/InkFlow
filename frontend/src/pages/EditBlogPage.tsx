import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Save, Send } from "lucide-react";
import { useNavigate, useParams } from "react-router-dom";
import { RichTextEditor } from "@/components/RichTextEditor";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { extractApiErrorMessage } from "@/services/authService";
import {
  fetchBlogById,
  updateBlog,
  type BlogStatus,
} from "@/services/blogService";
import { fetchCategories, type Category } from "@/services/categoryService";

function hasMeaningfulText(html: string): boolean {
  return html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim().length > 0;
}

export function EditBlogPage() {
  const { blogId } = useParams<{ blogId: string }>();
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [content, setContent] = useState("");
  const [status, setStatus] = useState<BlogStatus>("draft");
  const [pendingStatusChange, setPendingStatusChange] =
    useState<BlogStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [submittingStatus, setSubmittingStatus] = useState<BlogStatus | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!blogId) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const [blog, categoryList] = await Promise.all([
          fetchBlogById(blogId),
          fetchCategories().catch(() => [] as Category[]),
        ]);
        if (!active) return;
        setTitle(blog.title);
        setExcerpt(blog.excerpt ?? "");
        setCategoryId(blog.category_id ? String(blog.category_id) : "");
        setCategories(categoryList);
        setContent(blog.content);
        setStatus(blog.status);
      } catch (err) {
        if (!active) return;
        setError(extractApiErrorMessage(err, "Unable to load this blog post."));
      } finally {
        if (active) setLoading(false);
      }
    };

    void load();
    return () => {
      active = false;
    };
  }, [blogId]);

  const validateInputs = (): boolean => {
    setError(null);
    if (title.trim().length < 3) {
      setError("Title must be at least 3 characters.");
      return false;
    }
    if (!hasMeaningfulText(content)) {
      setError("Blog content cannot be empty.");
      return false;
    }
    return true;
  };

  const handleSave = async (targetStatus: BlogStatus) => {
    if (!blogId || !validateInputs()) return;

    setSubmittingStatus(targetStatus);
    try {
      const updated = await updateBlog(blogId, {
        title: title.trim(),
        excerpt: excerpt.trim(),
        category_id: categoryId ? Number(categoryId) : null,
        content,
        status: targetStatus,
      });
      navigate(`/blogs/${updated.id}`);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to update blog post."));
    } finally {
      setSubmittingStatus(null);
      setPendingStatusChange(null);
    }
  };

  const requestSave = (targetStatus: BlogStatus) => {
    if (!validateInputs()) return;
    if (targetStatus !== status) {
      setPendingStatusChange(targetStatus);
      return;
    }
    void handleSave(targetStatus);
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

  const isBusy = submittingStatus !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(`/blogs/${blogId}`)}
            aria-label="Back to blog details"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Edit Blog
            </h2>
            <p className="text-sm text-slate-500">
              Update your article content, category, or publication status.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pendingStatusChange ? (
            <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-3 py-1.5">
              <span className="text-xs font-medium text-violet-900">
                {pendingStatusChange === "published"
                  ? "Publish this article publicly?"
                  : "Unpublish and revert to draft?"}
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={isBusy}
                onClick={() => setPendingStatusChange(null)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isBusy}
                onClick={() => void handleSave(pendingStatusChange)}
              >
                {isBusy ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  "Confirm"
                )}
              </Button>
            </div>
          ) : (
            <>
              <Button
                variant="outline"
                disabled={isBusy}
                onClick={() => requestSave("draft")}
              >
                {submittingStatus === "draft" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Save className="h-4 w-4" />
                )}
                {status === "published" ? "Unpublish to Draft" : "Save Draft"}
              </Button>
              <Button
                disabled={isBusy}
                onClick={() => requestSave("published")}
              >
                {submittingStatus === "published" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                {status === "published" ? "Save Changes" : "Publish"}
              </Button>
            </>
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
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Article Editor</CardTitle>
            <CardDescription>
              Changes are saved directly to your InkFlow database.
            </CardDescription>
          </div>
          <Badge variant={status === "published" ? "success" : "secondary"}>
            {status === "published" ? "Published" : "Draft"}
          </Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label
                htmlFor="edit-title"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Title
              </label>
              <Input
                id="edit-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                disabled={isBusy}
              />
            </div>

            <div>
              <label
                htmlFor="edit-category"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Category
              </label>
              <select
                id="edit-category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
                disabled={isBusy}
                className="flex h-9 w-full rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-1 text-sm text-slate-900 transition-colors focus-visible:border-violet-400 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <option value="">Uncategorized</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-excerpt"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Excerpt <span className="text-slate-400">(optional)</span>
            </label>
            <Input
              id="edit-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              disabled={isBusy}
            />
          </div>

          <div>
            <span className="mb-1.5 block text-xs font-medium text-slate-700">
              Content
            </span>
            <RichTextEditor
              value={content}
              onChange={setContent}
              disabled={isBusy}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
