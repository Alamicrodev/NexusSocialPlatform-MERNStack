import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { BlogSummary } from "../types";


// Single blog card


export const formatBlogDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function BlogCard({ blog }: { blog: BlogSummary }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border bg-card">
      <Link to={`/blog/${blog.slug}`} className="block aspect-video bg-muted">
        {blog.coverImage && (
          <img src={blog.coverImage.url} alt="" loading="lazy" className="h-full w-full object-cover" />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-4">
        {blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {blog.tags.slice(0, 3).map((t) => (
              <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`}>
                <Badge variant="secondary">{t}</Badge>
              </Link>
            ))}
          </div>
        )}

        <Link to={`/blog/${blog.slug}`} className="space-y-1.5">
          <h2 className="line-clamp-2 font-semibold leading-snug hover:underline">{blog.title}</h2>
          <p className="line-clamp-3 text-sm text-muted-foreground">{blog.excerpt}</p>
        </Link>

        <div className="mt-auto flex items-center gap-2 pt-1 text-xs text-muted-foreground">
          <Link to={`/u/${blog.author.username}`} className="flex items-center gap-2 hover:text-foreground">
            <Avatar className="h-5 w-5">
              <AvatarImage src={blog.author.profilePicture} alt={blog.author.username} />
              <AvatarFallback className="text-[10px]">
                {blog.author.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {blog.author.username}
          </Link>
          <span>·</span>
          <span>{formatBlogDate(blog.publishedAt ?? blog.createdAt)}</span>
          <span>·</span>
          <span>{blog.readTime} min read</span>
        </div>
      </div>
    </article>
  );
}