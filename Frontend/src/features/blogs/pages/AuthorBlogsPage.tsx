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
import { RepublishRequestForm } from "../components/RepublishRequestForm";

// Author's own blog list page, with tabs for published, draft, and archived posts. Each post has actions for editing, archiving, restoring, or deleting.

const TABS: { value: BlogStatus; label: string }[] = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Drafts" },
  { value: "archived", label: "Archived" },
];

const EMPTY: Record<BlogStatus, string> = {
  published: "You haven't published anything yet.",
  draft: "No drafts.",
  archived: "Nothing archived.",
};

const CONFIRM_TEXT = {
  delete: "Delete permanently?",
  archive: "Archive? It will leave the public blog.",
  republish: "Publish this post again?",
} as const;

function AuthorBlogRow({ blog }: { blog: BlogSummary }) {
  const [confirm, setConfirm] = useState<keyof typeof CONFIRM_TEXT | null>(null);
  const archive = useArchiveBlog();
  const remove = useDeleteBlog();
  const republish = useRepublishBlog();
  const busy = archive.isPending || remove.isPending || republish.isPending;
  const error = archive.error ?? remove.error ?? republish.error;
  const [requesting, setRequesting] = useState(false)

  // archived by someone other than the author, so only staff can undo it
  const lockedByStaff =
    blog.status === "archived" && !!blog.archivedBy && blog.archivedBy !== blog.author._id;

   console.log(blog.archivedBy, blog.author, typeof blog.archivedBy, typeof blog.author?._id)

  const confirmAction = () => {
    if (confirm === "delete") remove.mutate({ blogId: blog._id });
    else if (confirm === "archive") archive.mutate({ blogId: blog._id });
    else if (confirm === "republish") republish.mutate(blog._id);
  };

  return (
    <article className="flex gap-4 rounded-lg border bg-card p-3">
      <div className="h-20 w-32 shrink-0 overflow-hidden rounded-md bg-muted">
        {blog.coverImage && (
          <img src={blog.coverImage.url} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </div>

      <div className="min-w-0 flex-1 space-y-2">
        <div>
          <h3 className="truncate font-medium">{blog.title}</h3>
          <p className="text-xs text-muted-foreground">
            Updated {formatBlogDate(blog.updatedAt)} · {blog.readTime} min read
          </p>
        </div>

        {lockedByStaff && !requesting && (
          <p className="text-sm text-muted-foreground">
            Archived by Staff.
            {blog.archiveReason ? ` Reason: ${blog.archiveReason}` : ""}. Only staff can restore it.
          </p>
        )}

        {confirm ? (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm">{CONFIRM_TEXT[confirm]}</span>
            <Button size="sm" variant={confirm === "delete" ? "destructive" : "default"} className="hover:cursor-pointer" disabled={busy}
              onClick={confirmAction}>
              {busy ? "Working…" : "Yes"}
            </Button>
            <Button size="sm" variant="ghost" className="hover:cursor-pointer" disabled={busy} onClick={() => setConfirm(null)}>No</Button>
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button size="sm" variant="outline" className="hover:cursor-pointer" render={<Link to={`/author/edit/${blog._id}`} />} nativeButton={false}>
              Edit
            </Button>
            {blog.status === "published" && (
              <>
                <Button size="sm" variant="ghost" className="hover:cursor-pointer" render={<Link to={`/blog/${blog.slug}`} />} nativeButton={false}>
                  View
                </Button>
                <Button size="sm" variant="ghost" className="hover:cursor-pointer" onClick={() => setConfirm("archive")}>Archive</Button>
              </>
            )}
            {blog.status === "archived" && !lockedByStaff && (
              <Button size="sm" variant="ghost" className="hover:cursor-pointer" onClick={() => setConfirm("republish")}>Republish</Button>
            )}
            <Button size="sm" variant="ghost" className="hover:cursor-pointer" onClick={() => setConfirm("delete")}>Delete</Button>
          </div>
        )}

        {requesting && <RepublishRequestForm blogId={blog._id} onCancel={() => setRequesting(false)} />}

        {error && <p className="text-sm text-destructive">{getErrorMessage(error)}</p>}
      </div>

      <Badge variant="outline" className="h-fit shrink-0 capitalize">{blog.status}</Badge>
    </article>
  );
}

export function AuthorBlogsPage() {
  const [status, setStatus] = useState<BlogStatus>("published");
  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useMyBlogs(status);

  const loadMoreRef = useIntersectionObserver({
    onIntersect: fetchNextPage,
    enabled: !!hasNextPage && !isFetchingNextPage,
  });

  const blogs = data?.pages.flatMap((p) => p.blogs) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex gap-2">
        {TABS.map((t) => (
          <Button key={t.value} size="sm" variant={status === t.value ? "default" : "outline"}
            onClick={() => setStatus(t.value)} className="hover:cursor-pointer">
            {t.label}
          </Button>
        ))}
      </div>

      {status === "archived" && (
        <p className="text-sm text-muted-foreground">
          Archived posts are hidden from the public blog. Moderators may archive posts that break the rules.
        </p>
      )}

      {isLoading && (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-28 w-full" />)}
        </div>
      )}
      {isError && <p className="text-sm text-muted-foreground">Couldn't load your posts. Try again.</p>}
      {!isLoading && !isError && blogs.length === 0 && (
        <p className="py-12 text-center text-sm text-muted-foreground">{EMPTY[status]}</p>
      )}

      <div className="space-y-3">
        {blogs.map((b) => <AuthorBlogRow key={b._id} blog={b} />)}
      </div>

      {hasNextPage && (
        <div ref={loadMoreRef} className="flex justify-center py-4">
          {isFetchingNextPage && <Skeleton className="h-4 w-24" />}
        </div>
      )}
    </div>
  );
}