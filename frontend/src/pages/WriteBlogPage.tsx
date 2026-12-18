import { useEffect, useState } from "react";
import { AlertCircle, ArrowLeft, Loader2, Save, Send } from "lucide-react";
import { useNavigate } from "react-router-dom";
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
import { createBlog, type BlogStatus } from "@/services/blogService";
import { fetchCategories, type Category } from "@/services/categoryService";

function hasMeaningfulText(html: string): boolean {
  return html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim().length > 0;
}

export function WriteBlogPage() {
  const navigate = useNavigate();

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [categoryId, setCategoryId] = useState<string>("");
  const [categories, setCategories] = useState<Category[]>([]);
  const [content, setContent] = useState("");
  const [confirmPublish, setConfirmPublish] = useState(false);
  const [submittingStatus, setSubmittingStatus] = useState<BlogStatus | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // Categories are optional
      });
    return () => {
      active = false;
    };
  }, []);

  const validateInputs = (): boolean => {
    setError(null);
    if (title.trim().length < 3) {
      setError("Please enter a title of at least 3 characters.");
      return false;
    }
    if (!hasMeaningfulText(content)) {
      setError("Please write some content before saving.");
      return false;
    }
    return true;
  };

  const handleSubmit = async (targetStatus: BlogStatus) => {
    if (!validateInputs()) return;

    setSubmittingStatus(targetStatus);
    try {
      const created = await createBlog({
        title: title.trim(),
        excerpt: excerpt.trim() || undefined,
        category_id: categoryId ? Number(categoryId) : null,
        content,
        status: targetStatus,
      });
      navigate(`/blogs/${created.id}`);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Unable to save your blog post."));
    } finally {
      setSubmittingStatus(null);
      setConfirmPublish(false);
    }
  };

  const isBusy = submittingStatus !== null;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/blogs")}
            aria-label="Back to My Blogs"
          >
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900">
              Write Blog
            </h2>
            <p className="text-sm text-slate-500">
              Compose your article with rich formatting and save or publish.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            disabled={isBusy}
            onClick={() => void handleSubmit("draft")}
          >
            {submittingStatus === "draft" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            Save as Draft
          </Button>

          {confirmPublish ? (
            <div className="flex items-center gap-2 rounded-lg border border-violet-200 bg-violet-50 px-2.5 py-1">
              <span className="text-xs font-medium text-violet-800">
                Publish publicly?
              </span>
              <Button
                size="sm"
                variant="ghost"
                disabled={isBusy}
                onClick={() => setConfirmPublish(false)}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                disabled={isBusy}
                onClick={() => void handleSubmit("published")}
              >
                {submittingStatus === "published" ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  "Confirm"
                )}
              </Button>
            </div>
          ) : (
            <Button
              disabled={isBusy}
              onClick={() => {
                if (validateInputs()) setConfirmPublish(true);
              }}
            >
              <Send className="h-4 w-4" />
              Publish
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
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <div>
            <CardTitle>Article Composer</CardTitle>
            <CardDescription>
              Add a title, category, optional summary, and formatted body content.
            </CardDescription>
          </div>
          <Badge variant="secondary">New Post</Badge>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="md:col-span-2">
              <label
                htmlFor="blog-title"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Title
              </label>
              <Input
                id="blog-title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter a clear, compelling article title..."
                disabled={isBusy}
              />
            </div>

            <div>
              <label
                htmlFor="blog-category"
                className="mb-1.5 block text-xs font-medium text-slate-700"
              >
                Category
              </label>
              <select
                id="blog-category"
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
              htmlFor="blog-excerpt"
              className="mb-1.5 block text-xs font-medium text-slate-700"
            >
              Excerpt <span className="text-slate-400">(optional)</span>
            </label>
            <Input
              id="blog-excerpt"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short summary shown in your blog list and public feed..."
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
