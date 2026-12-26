import { useState } from "react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { getErrorMessage } from "@/lib/errors";
import { formatBlogDate } from "../components/BlogCard";
import { useArchiveBlog, useDeleteBlog, useMyBlogs, useRepublishBlog } from "../hooks/useBlogs";
import type { BlogStatus, BlogSummary } from "../types";

const TABS: { value: BlogStatus | "all"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "archived", label: "Archived & review" },
];

const EMPTY: Record<BlogStatus | "all", string> = {
  all: "Your article workspace is empty.",
  published: "You haven't published anything yet.",
  draft: "No drafts yet.",
  archived: "Nothing archived or waiting for review.",
};

const CONFIRM_TEXT = {
  delete: "Delete this article permanently?",
  archive: "Archive this article? It will leave the public blog.",
  republish: "Republish this article now?",
} as const;

function AuthorBlogRow({ blog }: { blog: BlogSummary }) {
  const [confirm, setConfirm] = useState<keyof typeof CONFIRM_TEXT | null>(null);
  const archive = useArchiveBlog();
  const remove = useDeleteBlog();
  const republish = useRepublishBlog();
  const busy = archive.isPending || remove.isPending || republish.isPending;
  const error = archive.error ?? remove.error ?? republish.error;
  const lockedByStaff = blog.status === "archived" && !!blog.archivedBy && blog.archivedBy !== blog.author._id;

  const confirmAction = () => {
    if (confirm === "delete") remove.mutate({ blogId: blog._id });
    else if (confirm === "archive") archive.mutate({ blogId: blog._id });
    else if (confirm === "republish") republish.mutate(blog._id);
  };

  const published = blog.status === "published";
  const statusLabel = lockedByStaff ? "Archived · review needed" : blog.status;

  return (
    <article className="group rounded-2xl border border-border/75 bg-card p-4 transition-colors duration-200 hover:border-border sm:p-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="min-w-0 flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
            <Badge variant={published ? "secondary" : blog.status === "archived" ? "destructive" : "outline"} className="capitalize">{statusLabel}</Badge>
            <span className="text-xs tabular-nums text-muted-foreground">
              {published && blog.publishedAt ? formatBlogDate(blog.publishedAt) : `Updated ${formatBlogDate(blog.updatedAt)}`}
              {published && ` · ${blog.readTime} min read`}
            </span>
          </div>
          <h2 className="font-heading text-lg font-semibold leading-snug tracking-tight">{blog.title}</h2>
          <p className="line-clamp-2 text-sm leading-6 text-muted-foreground">{blog.excerpt}</p>
          {blog.tags.length > 0 && (
            <ul aria-label="Article tags" className="flex flex-wrap gap-1.5 pt-0.5">
              {blog.tags.slice(0, 4).map((tag) => <li key={tag} className="rounded-full bg-muted px-2.5 py-1 text-[11px] font-medium text-muted-foreground">#{tag}</li>)}
              {blog.tags.length > 4 && <li className="px-1 py-1 text-[11px] text-muted-foreground">+{blog.tags.length - 4}</li>}
            </ul>
          )}
          {lockedByStaff && (
            <p className="border-l-2 border-destructive/50 pl-3 text-sm text-muted-foreground">
              Archived by staff{blog.archiveReason ? `: ${blog.archiveReason}` : "."} You can edit it and request another review.
            </p>
          )}
          {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2 sm:max-w-56 sm:justify-end">
          {confirm ? (
            <div className="flex flex-wrap items-center gap-2 sm:justify-end">
              <span className="mr-1 text-xs text-muted-foreground">{CONFIRM_TEXT[confirm]}</span>
              <Button size="sm" variant={confirm === "delete" ? "destructive" : "default"} disabled={busy} onClick={confirmAction}>
                {busy ? "Working…" : "Confirm"}
              </Button>
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirm(null)}>Cancel</Button>
            </div>
          ) : (
            <>
              {lockedByStaff ? (
                <Button size="sm" className="hover:cursor-pointer" render={<Link to={`/author/edit/${blog._id}`} />} nativeButton={false}>Edit & request republish</Button>
              ) : (
                <Button size="sm" variant="outline" className="hover:cursor-pointer" render={<Link to={`/author/edit/${blog._id}`} />} nativeButton={false}>
                  {blog.status === "draft" ? "Continue editing" : "Edit"}
                </Button>
              )}
              {published && (
                <>
                  <Button size="sm" variant="outline" className="hover:cursor-pointer" render={<Link to={`/blog/${blog.slug}`} />} nativeButton={false}>View live</Button>
                  <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirm("archive")}>Archive</Button>
                </>
              )}
              {blog.status === "archived" && !lockedByStaff && (
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirm("republish")}>Republish</Button>
              )}
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => setConfirm("delete")}>Delete</Button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

export function AuthorBlogsPage() {
  const [status, setStatus] = useState<BlogStatus | "all">("all");
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyBlogs(status === "all" ? undefined : status);
  const loadMoreRef = useIntersectionObserver({ onIntersect: fetchNextPage, enabled: !!hasNextPage && !isFetchingNextPage });
  const blogs = data?.pages.flatMap((page) => page.blogs) ?? [];

  return (
    <div className="space-y-5">
      <div role="tablist" aria-label="Article status" className="flex gap-1 overflow-x-auto border-b border-border/70">
        {TABS.map((tab) => (
          <button key={tab.value} type="button" role="tab" aria-selected={status === tab.value}
            onClick={() => setStatus(tab.value)}
            className={`min-h-11 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${status === tab.value ? "border-foreground text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {tab.label}
          </button>
        ))}
      </div>

      {status === "archived" && <p className="text-sm text-muted-foreground">Archived articles are hidden from the public blog. Moderators may archive articles that need changes.</p>}
      {isLoading && <div className="space-y-3">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-36 w-full rounded-2xl" />)}</div>}
      {isError && <p className="rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">Couldn't load your articles. Try again.</p>}
      {!isLoading && !isError && blogs.length === 0 && (
        <div className="rounded-2xl border border-dashed p-8 text-center sm:p-12">
          <h2 className="font-heading text-lg font-semibold">{EMPTY[status]}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Draft an article or choose another status to see your work.</p>
          <Button className="mt-4" render={<Link to="/author/new" />} nativeButton={false}>Write an article</Button>
        </div>
      )}

      <div className="space-y-3">{blogs.map((blog) => <AuthorBlogRow key={blog._id} blog={blog} />)}</div>
      {hasNextPage && <div ref={loadMoreRef} className="flex justify-center py-4">{isFetchingNextPage && <Skeleton className="h-4 w-24" />}</div>}
    </div>
  );
}
