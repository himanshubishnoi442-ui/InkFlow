import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  BookOpen,
  Calendar,
  ChevronLeft,
  ChevronRight,
  Heart,
  Loader2,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { extractApiErrorMessage } from "@/services/authService";
import {
  fetchPublicAuthorBlogs,
  type PublicBlogSummary,
} from "@/services/publicBlogService";
import {
  fetchPublicUserProfile,
  type PublicUserProfile,
} from "@/services/userService";

const PAGE_SIZE = 6;

export function AuthorProfilePage() {
  const { username } = useParams<{ username: string }>();
  const navigate = useNavigate();

  const [profile, setProfile] = useState<PublicUserProfile | null>(null);
  const [blogs, setBlogs] = useState<PublicBlogSummary[]>([]);
  const [page, setPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const loadAuthorData = useCallback(async () => {
    if (!username) return;
    setLoading(true);
    setError(null);
    try {
      const [profileData, blogsData] = await Promise.all([
        fetchPublicUserProfile(username),
        fetchPublicAuthorBlogs(username, { page, page_size: PAGE_SIZE }),
      ]);
      setProfile(profileData);
      setBlogs(blogsData.items);
      setTotalPages(blogsData.total_pages);
    } catch (err) {
      setError(extractApiErrorMessage(err, "Author profile not found."));
    } finally {
      setLoading(false);
    }
  }, [username, page]);

  useEffect(() => {
    void loadAuthorData();
  }, [loadAuthorData]);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
          Loading author profile...
        </CardContent>
      </Card>
    );
  }

  if (error || !profile) {
    return (
      <div className="space-y-4">
        <Button variant="outline" onClick={() => navigate("/explore")}>
          <ArrowLeft className="h-4 w-4" />
          Back to Explore
        </Button>
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{error || "Author not found."}</span>
        </div>
      </div>
    );
  }

  const displayName = profile.full_name || profile.username;
  const initials = displayName.slice(0, 2).toUpperCase();

  return (
    <div className="space-y-6">
      <Button variant="outline" size="sm" onClick={() => navigate("/explore")}>
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Button>

      <Card>
        <CardContent className="flex flex-col justify-between gap-5 p-6 sm:flex-row sm:items-center">
          <div className="flex items-start gap-4">
            {profile.avatar_url ? (
              <img
                src={profile.avatar_url}
                alt={displayName}
                className="h-16 w-16 shrink-0 rounded-2xl border border-slate-200 object-cover"
              />
            ) : (
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-violet-100 text-lg font-bold text-violet-700">
                {initials}
              </div>
            )}

            <div className="space-y-1">
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                {displayName}
              </h1>
              <p className="text-xs font-medium text-slate-500">
                @{profile.username} • Member since{" "}
                {new Date(profile.created_at).toLocaleDateString()}
              </p>
              {profile.bio && (
                <p className="max-w-2xl pt-1 text-sm leading-relaxed text-slate-600">
                  {profile.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-2.5">
            <Badge variant="default">
              {profile.total_published_posts}{" "}
              {profile.total_published_posts === 1
                ? "Published Post"
                : "Published Posts"}
            </Badge>
            <Badge variant="secondary" className="gap-1">
              <Heart className="h-3 w-3 text-rose-500" />
              {profile.total_likes_received}{" "}
              {profile.total_likes_received === 1 ? "Like" : "Likes"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {blogs.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-14 text-center">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-violet-50 text-violet-600">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-base font-semibold text-slate-900">
              No published posts yet
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              This author hasn&apos;t published any public articles yet.
            </p>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {blogs.map((blog) => {
              const displayDate = blog.published_at || blog.created_at;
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

                    <CardTitle className="line-clamp-2 text-base">
                      <Link
                        to={`/explore/${blog.slug}`}
                        className="hover:text-violet-700"
                      >
                        {blog.title}
                      </Link>
                    </CardTitle>

                    {blog.excerpt && (
                      <CardDescription className="line-clamp-3 text-xs">
                        {blog.excerpt}
                      </CardDescription>
                    )}
                  </CardHeader>

                  <CardContent className="border-t border-slate-100 pt-3 text-right text-xs">
                    <Link
                      to={`/explore/${blog.slug}`}
                      className="font-semibold text-violet-600 hover:text-violet-700"
                    >
                      Read article →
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
