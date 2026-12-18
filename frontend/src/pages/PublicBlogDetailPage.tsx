import { useEffect, useState, type FormEvent } from "react";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Heart,
  Loader2,
  MessageSquare,
  PenSquare,
  Send,
  Trash2,
  User as UserIcon,
} from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/context/AuthContext";
import { extractApiErrorMessage } from "@/services/authService";
import {
  createBlogComment,
  deleteBlogComment,
  fetchBlogComments,
  fetchBlogLikes,
  likeBlog,
  unlikeBlog,
  updateBlogComment,
  type BlogComment,
} from "@/services/engagementService";
import {
  fetchPublicBlogBySlug,
  type PublicBlogDetail,
} from "@/services/publicBlogService";

export function PublicBlogDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [blog, setBlog] = useState<PublicBlogDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [likesCount, setLikesCount] = useState<number>(0);
  const [likedByMe, setLikedByMe] = useState<boolean>(false);
  const [likeBusy, setLikeBusy] = useState<boolean>(false);
  const [engagementError, setEngagementError] = useState<string | null>(null);

  const [comments, setComments] = useState<BlogComment[]>([]);
  const [newComment, setNewComment] = useState<string>("");
  const [submittingComment, setSubmittingComment] = useState<boolean>(false);
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editingContent, setEditingContent] = useState<string>("");
  const [savingEditId, setSavingEditId] = useState<number | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  useEffect(() => {
    if (!slug) return;
    let active = true;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await fetchPublicBlogBySlug(slug);
        if (!active) return;
        setBlog(data);

        const [likeData, commentList] = await Promise.all([
          fetchBlogLikes(data.id).catch(() => ({
            blog_id: data.id,
            likes_count: 0,
            liked_by_current_user: false,
          })),
          fetchBlogComments(data.id).catch(() => [] as BlogComment[]),
        ]);
        if (!active) return;
        setLikesCount(likeData.likes_count);
        setLikedByMe(likeData.liked_by_current_user);
        setComments(commentList);
      } catch (err) {
        if (active) {
          setError(
            extractApiErrorMessage(err, "Published article was not found.")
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
  }, [slug]);

  const handleToggleLike = async () => {
    if (!blog) return;
    if (!isAuthenticated) {
      setEngagementError("Please sign in to like articles.");
      return;
    }
    if (likeBusy) return;

    const prevLiked = likedByMe;
    const prevCount = likesCount;

    // Optimistic update with rollback on error
    setEngagementError(null);
    setLikedByMe(!prevLiked);
    setLikesCount(prevLiked ? Math.max(0, prevCount - 1) : prevCount + 1);
    setLikeBusy(true);

    try {
      const res = prevLiked
        ? await unlikeBlog(blog.id)
        : await likeBlog(blog.id);
      setLikesCount(res.likes_count);
      setLikedByMe(res.liked_by_current_user);
    } catch (err) {
      // Rollback optimistic update
      setLikedByMe(prevLiked);
      setLikesCount(prevCount);
      setEngagementError(
        extractApiErrorMessage(err, "Unable to update like status.")
      );
    } finally {
      setLikeBusy(false);
    }
  };

  const handleAddComment = async (e: FormEvent) => {
    e.preventDefault();
    if (!blog) return;
    setEngagementError(null);

    const trimmed = newComment.trim();
    if (!trimmed) {
      setEngagementError("Please enter a comment before posting.");
      return;
    }

    setSubmittingComment(true);
    try {
      const created = await createBlogComment(blog.id, trimmed);
      setComments((prev) => [created, ...prev]);
      setNewComment("");
    } catch (err) {
      setEngagementError(
        extractApiErrorMessage(err, "Unable to post comment.")
      );
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleSaveEdit = async (commentId: number) => {
    setEngagementError(null);
    const trimmed = editingContent.trim();
    if (!trimmed) {
      setEngagementError("Comment cannot be empty.");
      return;
    }

    setSavingEditId(commentId);
    try {
      const updated = await updateBlogComment(commentId, trimmed);
      setComments((prev) =>
        prev.map((c) => (c.id === commentId ? updated : c))
      );
      setEditingCommentId(null);
      setEditingContent("");
    } catch (err) {
      setEngagementError(
        extractApiErrorMessage(err, "Unable to update comment.")
      );
    } finally {
      setSavingEditId(null);
    }
  };

  const handleDeleteComment = async (commentId: number) => {
    setEngagementError(null);
    setDeletingId(commentId);
    try {
      await deleteBlogComment(commentId);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
      setConfirmDeleteId(null);
    } catch (err) {
      setEngagementError(
        extractApiErrorMessage(err, "Unable to delete comment.")
      );
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center gap-3 py-16 text-sm text-slate-500">
          <Loader2 className="h-5 w-5 animate-spin text-violet-600" />
          Loading article...
        </CardContent>
      </Card>
    );
  }

  if (error || !blog) {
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
          <span>{error || "Article not found."}</span>
        </div>
      </div>
    );
  }

  const authorLabel = blog.author.full_name || blog.author.username;
  const displayDate = blog.published_at || blog.created_at;

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Button variant="outline" size="sm" onClick={() => navigate("/explore")}>
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Button>

      <Card>
        <CardHeader className="space-y-4 border-b border-slate-100 pb-6">
          <div className="flex flex-wrap items-center gap-2.5">
            {blog.category && (
              <Badge variant="default">{blog.category.name}</Badge>
            )}
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
              <Calendar className="h-3.5 w-3.5" />
              Published {new Date(displayDate).toLocaleDateString()}
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
            {blog.title}
          </h1>

          {blog.excerpt && (
            <p className="text-sm leading-relaxed text-slate-500">
              {blog.excerpt}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
            <Link
              to={`/authors/${blog.author.username}`}
              className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 hover:text-violet-700"
            >
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-100 text-[11px] font-bold text-violet-700">
                <UserIcon className="h-3.5 w-3.5" />
              </span>
              <span>{authorLabel}</span>
              <span className="font-normal text-slate-400">
                @{blog.author.username}
              </span>
            </Link>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                size="sm"
                variant={likedByMe ? "default" : "outline"}
                onClick={() => void handleToggleLike()}
                disabled={likeBusy}
                aria-pressed={likedByMe}
              >
                <Heart
                  className={`h-4 w-4 ${likedByMe ? "fill-current" : ""}`}
                />
                <span>{likesCount}</span>
              </Button>

              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500">
                <MessageSquare className="h-4 w-4 text-slate-400" />
                {comments.length}
              </span>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-6">
          <div
            className="inkflow-prose text-sm"
            dangerouslySetInnerHTML={{ __html: blog.content }}
          />
        </CardContent>
      </Card>

      {engagementError && (
        <div
          role="alert"
          className="flex items-center justify-between gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
        >
          <div className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{engagementError}</span>
          </div>
          {!isAuthenticated && (
            <Link
              to="/login"
              className="text-xs font-semibold underline hover:text-rose-900"
            >
              Sign in
            </Link>
          )}
        </div>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <MessageSquare className="h-4 w-4 text-violet-600" />
            Comments ({comments.length})
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-6">
          {isAuthenticated ? (
            <form
              onSubmit={(e) => void handleAddComment(e)}
              className="space-y-3"
            >
              <textarea
                rows={3}
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Share your thoughts on this article..."
                disabled={submittingComment}
                className="w-full rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:border-violet-400 focus-visible:bg-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
              />
              <div className="flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={submittingComment || !newComment.trim()}
                >
                  {submittingComment ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Send className="h-4 w-4" />
                  )}
                  Post Comment
                </Button>
              </div>
            </form>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-xs text-slate-600">
              <span>Sign in to join the discussion and like this article.</span>
              <Link to="/login">
                <Button size="sm" variant="outline">
                  Sign in
                </Button>
              </Link>
            </div>
          )}

          {comments.length === 0 ? (
            <p className="py-4 text-center text-sm text-slate-500">
              No comments yet. Be the first to share your thoughts.
            </p>
          ) : (
            <div className="divide-y divide-slate-100">
              {comments.map((comment) => {
                const isOwner = user?.id === comment.user_id;
                const commenterName =
                  comment.author.full_name || comment.author.username;

                return (
                  <div key={comment.id} className="space-y-2 py-4 first:pt-0">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs">
                        <Link
                          to={`/authors/${comment.author.username}`}
                          className="font-semibold text-slate-900 hover:text-violet-700"
                        >
                          {commenterName}
                        </Link>
                        <span className="text-slate-400">
                          @{comment.author.username}
                        </span>
                        <span className="text-slate-400">
                          • {new Date(comment.created_at).toLocaleString()}
                        </span>
                      </div>

                      {isOwner && editingCommentId !== comment.id && (
                        <div className="flex items-center gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-400 hover:text-slate-700"
                            aria-label="Edit comment"
                            onClick={() => {
                              setEditingCommentId(comment.id);
                              setEditingContent(comment.content);
                              setConfirmDeleteId(null);
                            }}
                          >
                            <PenSquare className="h-3.5 w-3.5" />
                          </Button>

                          {confirmDeleteId === comment.id ? (
                            <div className="flex items-center gap-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={() => setConfirmDeleteId(null)}
                                disabled={deletingId === comment.id}
                              >
                                Cancel
                              </Button>
                              <Button
                                size="sm"
                                onClick={() =>
                                  void handleDeleteComment(comment.id)
                                }
                                disabled={deletingId === comment.id}
                                className="bg-rose-600 text-white hover:bg-rose-700"
                              >
                                {deletingId === comment.id ? (
                                  <Loader2 className="h-3 w-3 animate-spin" />
                                ) : (
                                  "Delete"
                                )}
                              </Button>
                            </div>
                          ) : (
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-rose-600"
                              aria-label="Delete comment"
                              onClick={() => setConfirmDeleteId(comment.id)}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          )}
                        </div>
                      )}
                    </div>

                    {editingCommentId === comment.id ? (
                      <div className="space-y-2 pt-1">
                        <textarea
                          rows={2}
                          value={editingContent}
                          onChange={(e) => setEditingContent(e.target.value)}
                          disabled={savingEditId === comment.id}
                          className="w-full rounded-lg border border-slate-200 bg-white p-2.5 text-sm text-slate-900 focus-visible:border-violet-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500/20"
                        />
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setEditingCommentId(null);
                              setEditingContent("");
                            }}
                            disabled={savingEditId === comment.id}
                          >
                            Cancel
                          </Button>
                          <Button
                            size="sm"
                            onClick={() => void handleSaveEdit(comment.id)}
                            disabled={savingEditId === comment.id}
                          >
                            {savingEditId === comment.id ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              "Save"
                            )}
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-slate-700">
                        {comment.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
