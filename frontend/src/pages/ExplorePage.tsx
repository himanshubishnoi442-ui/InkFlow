import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Search,
  User as UserIcon,
} from "lucide-react";
import { Link } from "react-router-dom";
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
import { fetchCategories, type Category } from "@/services/categoryService";
import {
  fetchPublicBlogs,
  type PublicBlogSummary,
} from "@/services/publicBlogService";

const PAGE_SIZE = 6;

export function ExplorePage() {
  const [blogs, setBlogs] = useState<PublicBlogSummary[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [searchInput, setSearchInput] = useState<string>("");
  const [debouncedSearch, setDebouncedSearch] = useState<string>("");
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [total, setTotal] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((data) => {
        if (active) setCategories(data);
      })
      .catch(() => {
        // Non-fatal: feed still works without category pills
      });
    return () => {
      active = false;
    };
  }, []);

  const loadFeed = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetchPublicBlogs({
        page,
        page_size: PAGE_SIZE,
        search: debouncedSearch || undefined,
        category: selectedCategory || undefined,
      });
      setBlogs(response.items);
      setTotal(response.total);
      setTotalPages(response.total_pages);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Failed to load published blogs."));
    } finally {
      setLoading(false);
    }
  }, [page, debouncedSearch, selectedCategory]);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const handleCategoryChange = (slug: string) => {
    setSelectedCategory(slug);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] sm:p-8">
        <div className="max-w-2xl space-y-2">
          <Badge variant="default">InkFlow Explore</Badge>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            Stories, engineering notes, and ideas from InkFlow writers
          </h1>
          <p className="text-sm text-slate-500">
            Browse published articles across topics, or filter by category and
            keywords.
          </p>
        </div>

        <div className="mt-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <Input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search articles by title or content..."
              className="pl-9"
              aria-label="Search public articles"
            />
          </div>

          <span className="text-xs font-medium text-slate-500">
            {total} {total === 1 ? "article" : "articles"} published
          </span>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant={selectedCategory === "" ? "default" : "outline"}
            onClick={() => handleCategoryChange("")}
          >
            All Topics
          </Button>
          {categories.map((cat) => (
            <Button
              key={cat.id}
              size="sm"
              variant={selectedCategory === cat.slug ? "default" : "outline"}
              onClick={() => handleCategoryChange(cat.slug)}
            >
              {cat.name}
            </Button>
          ))}
        </div>
      </section>

      {error && (
        <div
          role="alert"
          className="flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
          <Button variant="outline" size="sm" onClick={() => void loadFeed()}>
            Retry
          </Button>
        </div>
      )}

      {loading ? (
        <Card>
          <CardContent className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
            <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
            Loading published articles...
          </CardContent>
        </Card>
      ) : blogs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No published articles found
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500">
              {debouncedSearch || selectedCategory
                ? "Try adjusting your search keywords or clearing the category filter."
                : "Published articles from InkFlow authors will appear here."}
            </p>
            {(debouncedSearch || selectedCategory) && (
              <Button
                variant="outline"
                className="mt-4"
                onClick={() => {
                  setSearchInput("");
                  setDebouncedSearch("");
                  setSelectedCategory("");
                  setPage(1);
                }}
              >
                Reset Filters
              </Button>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => {
              const displayDate = blog.published_at || blog.created_at;
              const authorLabel = blog.author.full_name || blog.author.username;

              return (
                <Card
                  key={blog.id}
                  className="flex flex-col justify-between transition-all duration-150 hover:border-slate-300 hover:shadow-sm"
                >
                  <CardHeader className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      {blog.category ? (
                        <Badge variant="default">{blog.category.name}</Badge>
                      ) : (
                        <Badge variant="secondary">Article</Badge>
                      )}
                      <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                        <Calendar className="h-3 w-3" />
                        {new Date(displayDate).toLocaleDateString()}
                      </span>
                    </div>

                    <CardTitle className="line-clamp-2 text-base leading-snug">
                      <Link
                        to={`/explore/${blog.slug}`}
                        className="hover:text-violet-700"
                      >
                        {blog.title}
                      </Link>
                    </CardTitle>

                    {blog.excerpt && (
                      <CardDescription className="line-clamp-3 text-xs leading-relaxed">
                        {blog.excerpt}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent className="flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                    <Link
                      to={`/authors/${blog.author.username}`}
                      className="inline-flex items-center gap-1.5 font-medium text-slate-700 hover:text-violet-700"
                    >
                      <UserIcon className="h-3.5 w-3.5 text-slate-400" />
                      {authorLabel}
                    </Link>

                    <Link
                      to={`/explore/${blog.slug}`}
                      className="font-semibold text-violet-600 hover:text-violet-700"
                    >
                      Read →
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-slate-200/80 pt-5">
              <p className="text-xs text-slate-500">
                Page {page} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
