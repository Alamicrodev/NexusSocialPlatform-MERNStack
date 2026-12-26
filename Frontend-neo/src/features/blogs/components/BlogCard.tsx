import { Link } from "react-router-dom";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import type { BlogSummary } from "../types";


// Single blog card


export const formatBlogDate = (iso: string) =>
  new Date(iso).toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });

export function BlogCard({ blog }: { blog: BlogSummary }) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border border-border/70 bg-card transition-colors hover:border-border hover:shadow-lg">
      <Link to={`/blog/${blog.slug}`} aria-label={`Read ${blog.title}`} className="block aspect-[1.55/1] overflow-hidden bg-muted">
        {blog.coverImage && (
          <img src={blog.coverImage.url} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]" />
        )}
      </Link>

      <div className="flex flex-1 flex-col gap-3 p-5">
        <p className="text-xs text-muted-foreground">{formatBlogDate(blog.publishedAt ?? blog.createdAt)} · {blog.readTime} min read</p>
        {blog.tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {blog.tags.slice(0, 3).map((t) => (
              <Link key={t} to={`/blog?tag=${encodeURIComponent(t)}`}>
                <Badge variant="secondary" className="rounded-full px-2.5">{t}</Badge>
              </Link>
            ))}
          </div>
        )}

        <Link to={`/blog/${blog.slug}`} className="space-y-1.5">
          <h2 className="line-clamp-2 font-heading text-xl font-bold leading-snug group-hover:[color:var(--nexus-accent)]">{blog.title}</h2>
          <p className="line-clamp-3 text-sm leading-6 text-muted-foreground">{blog.excerpt}</p>
        </Link>

        <div className="mt-auto flex items-center gap-2 border-t pt-3 text-xs text-muted-foreground">
          <Link to={`/u/${blog.author.username}`} className="flex items-center gap-2 hover:text-foreground">
            <Avatar className="h-5 w-5">
              <AvatarImage src={blog.author.profilePicture} alt={blog.author.username} />
              <AvatarFallback className="text-[10px]">
                {blog.author.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            {blog.author.username}
          </Link>
        </div>
      </div>
    </article>
  );
}
