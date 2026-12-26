import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useDebounce } from "@/hooks/useDebounce";
import { useIntersectionObserver } from "@/hooks/useIntersectionObserver";
import { BlogCard } from "../components/BlogCard";
import { useBlogs } from "../hooks/useBlogs";

// Public blog list page

export function BlogListPage() {
  const [params, setParams] = useSearchParams();
  const tag = params.get("tag") ?? undefined;
  const [search, setSearch] = useState("");
  const debounced = useDebounce(search, 400).trim();

  const { data, isLoading, isError, fetchNextPage, hasNextPage, isFetchingNextPage } = useBlogs({
    tag,
    search: debounced || undefined,
  });

  const loadMoreRef = useIntersectionObserver({
    onIntersect: fetchNextPage,
    enabled: !!hasNextPage && !isFetchingNextPage,
  });

  const blogs = data?.pages.flatMap((p) => p.blogs) ?? [];

  const clearTag = () =>
    setParams((p) => { p.delete("tag"); return p; }, { replace: true });

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-6 md:py-12">
      <header className="rounded-2xl border border-teal-700/20 bg-card p-5 sm:p-6">
        <p className="nexus-mono text-xs font-semibold uppercase tracking-[.18em] nexus-accent">Ideas from the community</p>
        <h1 className="mt-2 font-heading text-2xl font-bold tracking-tight sm:text-3xl">Nexus Blog</h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted-foreground">Stories, perspectives, and practical notes from people building together.</p>
        <div className="mt-5 flex flex-wrap gap-2" aria-label="Popular topics">
          {['Design', 'Community', 'Engineering', 'Product'].map((topic) => <button key={topic} type="button" onClick={() => setParams({ tag: topic.toLowerCase() }, { replace: true })} className="rounded-full border bg-background px-3 py-1.5 text-xs font-medium text-muted-foreground transition-colors hover:border-teal-700/40 hover:text-teal-800 dark:hover:border-teal-400/50 dark:hover:text-teal-200">#{topic.toLowerCase()}</button>)}
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:max-w-lg">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input aria-label="Search articles" className="h-11 rounded-xl pl-10" placeholder="Search articles" value={search}
            onChange={(e) => setSearch(e.target.value)} />
        </div>
        {tag && (
          <button type="button" className="hover:cursor-pointer" onClick={clearTag} aria-label={`Clear tag ${tag}`}>
            <Badge className="gap-1.5">
              {tag}
              <X className="h-3 w-3" />
            </Badge>
          </button>
        )}
        <p className="text-sm font-medium text-muted-foreground">{blogs.length ? `${blogs.length} ${blogs.length === 1 ? 'story' : 'stories'}` : 'Community stories'}</p>
      </div>

      {isLoading && (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-72 w-full" />)}
        </div>
      )}

      {isError && <p className="text-sm text-muted-foreground">Couldn't load articles. Try again.</p>}

      {!isLoading && !isError && blogs.length === 0 && (
        <p className="py-16 text-center text-sm text-muted-foreground">No articles found.</p>
      )}

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {blogs.map((b) => <BlogCard key={b._id} blog={b} />)}
      </div>

      {hasNextPage && (
        <div ref={loadMoreRef} className="flex justify-center py-4">
          {isFetchingNextPage && <Skeleton className="h-4 w-24" />}
        </div>
      )}
    </div>
  );
}
