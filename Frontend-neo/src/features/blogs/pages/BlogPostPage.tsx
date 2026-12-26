import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Flag } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useAppSelector } from "@/app/hooks";
import { sanitizeBlogHtml } from "@/lib/sanitizeHTML";
import { ReportModal } from "@/features/reports/components/ReportModal";
import { BlogModerationPanel } from "../components/BlogModerationPanel";
import { formatBlogDate } from "../components/BlogCard";
import { useBlog } from "../hooks/useBlogs";

// Public blog post page

export function BlogPostPage() {
  const { slug } = useParams<{ slug: string }>();
  const user = useAppSelector((s) => s.auth.user);
  const { data: blog, isLoading, isError } = useBlog(slug!);
  const [reportOpen, setReportOpen] = useState(false);

  const html = useMemo(() => (blog ? sanitizeBlogHtml(blog.content) : ""), [blog]);

  useEffect(() => {
    if (!blog) return;
    document.title = `${blog.title} | Nexus`;
    return () => { document.title = "Nexus"; };
  }, [blog]);

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4 px-4 py-8">
        <Skeleton className="h-8 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="aspect-video w-full" />
      </div>
    );
  }

  if (isError || !blog) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <p className="text-sm text-muted-foreground">This article doesn't exist or is no longer available.</p>
        <Button variant="link" render={<Link to="/blog" />} nativeButton={false}>Back to the blog</Button>
      </div>
    );
  }

  const canReport = !!user && user._id !== blog.author._id;

  return (
    <article className="mx-auto max-w-4xl space-y-6 px-4 py-8 md:py-12">
      <header className="mx-auto max-w-4xl space-y-5">
        <Link to="/blog" className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground transition-colors hover:text-foreground"><ArrowLeft className="h-4 w-4" /> Back to blog</Link>
        {blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {blog.tags.map((t) => (
              <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`}>
                <Badge variant="secondary" className="rounded-full px-3">{t}</Badge>
              </Link>
            ))}
          </div>
        )}
        <h1 className="font-heading text-4xl font-bold leading-[1.1] tracking-tight sm:text-5xl">{blog.title}</h1>

        <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
          <Link to={`/u/${blog.author.username}`} className="flex items-center gap-2 hover:text-foreground">
            <Avatar className="h-8 w-8">
              <AvatarImage src={blog.author.profilePicture} alt={blog.author.username} />
              <AvatarFallback>{blog.author.username.slice(0, 2).toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="font-medium text-foreground">{blog.author.username} <span className="font-normal text-muted-foreground">· @{blog.author.username}</span></span>
          </Link>
          <span>·</span>
          <span>{formatBlogDate(blog.publishedAt ?? blog.createdAt)}</span>
          <span>·</span>
          <span>{blog.readTime} min read</span>
        </div>
      </header>

      {blog.coverImage && (
        <img src={blog.coverImage.url} alt="" className="max-h-[560px] w-full rounded-2xl object-cover" />
      )}

      <div
        className="prose prose-lg mx-auto max-w-none rounded-2xl border bg-card p-5 leading-relaxed dark:prose-invert sm:p-8 [&_p:empty]:min-h-[1.5em] [&_audio]:w-full [&_img]:rounded-xl [&_video]:w-full [&_video]:rounded-xl"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {canReport && (
        <div className="border-t pt-4">
          <Button variant="ghost" size="sm" onClick={() => setReportOpen(true)} className="hover:cursor-pointer">
            <Flag className="mr-2 h-4 w-4" />
            Report this article
          </Button>
        </div>
      )}

      <BlogModerationPanel blog={blog} />

      {reportOpen && (
        <ReportModal type="blog" targetId={blog._id} open={reportOpen} onOpenChange={setReportOpen} />
      )}
    </article>
  );
}
