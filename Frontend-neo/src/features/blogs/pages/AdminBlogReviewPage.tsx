import { useMemo } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { sanitizeBlogHtml } from "@/lib/sanitizeHTML";
import { BlogModerationPanel } from "../components/BlogModerationPanel";
import { formatBlogDate } from "../components/BlogCard";
import { useBlogForEdit } from "../hooks/useBlogs";

// still under development, but this page is for admins to review a blog post that has been reported or flagged. It shows the blog content and provides moderation actions like approving, rejecting, or archiving the post.

export function AdminBlogReviewPage() {
  const { blogId } = useParams<{ blogId: string }>();
  const navigate = useNavigate();
  const { data: blog, isLoading, isError } = useBlogForEdit(blogId ?? "");
  const html = useMemo(() => (blog ? sanitizeBlogHtml(blog.content) : ""), [blog]);

  if (isLoading) return <Skeleton className="h-64 w-full" />;
  if (isError || !blog) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Couldn't load this post.</p>;
  }

  return (
    <article className="space-y-6">
      <div className="space-y-2 rounded-2xl border bg-muted/40 p-5 text-sm">
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="capitalize">{blog.status}</Badge>
          <span className="text-muted-foreground">Last edited {formatBlogDate(blog.updatedAt)}</span>
        </div>
        {blog.archiveReason && (
          <p><span className="text-muted-foreground">Archived because: </span>{blog.archiveReason}</p>
        )}
        <p className="text-muted-foreground">
          By{" "}
          <Link to={`/u/${blog.author.username}`} className="font-medium text-foreground hover:underline">
            @{blog.author.username}
          </Link>
        </p>
      </div>

      <section className="space-y-4 rounded-2xl border bg-card p-5 sm:p-8">
      <h1 className="font-heading text-3xl font-bold leading-tight">{blog.title}</h1>
      {blog.coverImage && <img src={blog.coverImage.url} alt="" className="max-h-[480px] w-full rounded-xl object-cover" />}
      <div
        className="prose max-w-none dark:prose-invert [&_audio]:w-full [&_img]:rounded-xl [&_video]:w-full [&_video]:rounded-xl"
        dangerouslySetInnerHTML={{ __html: html }}
      />
      </section>

      <BlogModerationPanel blog={blog} onDone={() => navigate("/admin/reports?type=blog")} />
    </article>
  );
}
