import { Link } from "react-router-dom";
import {
  ArrowRight,
  Code2,
  ImagePlus,
  MessageCircle,
  Shield,
} from "lucide-react";
import { useAppSelector } from "@/app/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BlogCard } from "@/features/blogs/components/BlogCard";
import { useBlogs } from "@/features/blogs/hooks/useBlogs";
import { VerifiedBanner } from "@/features/auth/components/VerifiedBanner";

const FEATURE_SECTIONS = [
  {
    icon: ImagePlus,
    title: "Create Posts, Like & Comment",
    description:
      "Upload photos, videos, music, and documents, share your location on a map, tag friends, and use topic tags to reach a global audience. Like posts, reply to comments, and unlock media comments when you invite 5 people.",
    cta: "See posting & comment features",
  },
  {
    icon: MessageCircle,
    title: "Real-Time Chat & Notifications",
    description:
      "Message friends live with online status indicators, typing alerts, and media sharing. Get instant in-app notifications for likes, comments, and follows, plus email notifications.",
    cta: "See chat & notifications",
  },
  {
    icon: Shield,
    title: "Community Moderation & Author Studio",
    description:
      "Report any post, profile, comment, or blog that breaks the rules. Apply to become a Moderator to help keep the community safe, or apply to become an Author and publish blog posts.",
    cta: "See moderation & roles",
  },
];

const TECH_SUMMARY = [
  "React 19 & TypeScript",
  "Redux Toolkit",
  "TanStack Query",
  "Tailwind CSS and shadcn components",
  "Node.js & Express",
  "MongoDB & Mongoose",
  "JWT Access & Refresh Tokens",
  "Socket.IO",
  "Cloudinary",
  "Zod",
];

export function LandingPage() {
  const user = useAppSelector((s) => s.auth.user);
  const { data: blogsData, isLoading: blogsLoading } = useBlogs({});
  const latestBlogs = blogsData?.pages.flatMap((p) => p.blogs).slice(0, 3) ?? [];

  return (
    <div className="bg-background text-foreground">
      <VerifiedBanner />
      {/* Hero */}
      <section className="border-b border-border/70 bg-background">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-14 md:grid-cols-[1.2fr_0.8fr] md:px-8 md:py-16">
          <div className="space-y-6">
            <h1 className="max-w-2xl font-heading text-4xl font-bold tracking-tight sm:text-5xl md:text-[52px] md:leading-[1.12]">
              Share posts, chat live with friends, and publish stories on <span className="nexus-accent">Nexus.</span>
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted-foreground sm:text-lg">
              Nexus is a social media and blogging platform where you can post photos, music, and locations, connect through hashtags and comments, message friends in real time, and read or write community articles.
            </p>
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {user ? (
                <Button size="lg" render={<Link to="/feed" />} nativeButton={false}>Go to feed</Button>
              ) : (
                <Button size="lg" render={<Link to="/signup" />} nativeButton={false}>Create account</Button>
              )}
              <Button size="lg" variant="outline" render={<Link to="/explore" />} nativeButton={false}>Explore posts</Button>
              <Link to="/blog" className="inline-flex items-center gap-2 px-2 py-3 text-sm font-semibold nexus-accent hover:underline">
                Read the blog <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>

          <article className="rounded-2xl border border-border/70 bg-card p-4 shadow-sm sm:p-5">
            <div className="mb-4 flex items-center gap-3">
              <img src="/images/landing/priya-nair.png" alt="Priya Nair" className="h-10 w-10 rounded-full object-cover" />
              <div>
                <p className="text-sm font-semibold">Priya Nair</p>
                <p className="nexus-mono text-xs text-muted-foreground">@priya_nair, 2 hours ago</p>
              </div>
            </div>
            <p className="mb-4 text-sm leading-relaxed">Just published our notes on building accessible comment threads and predictable moderation queues in Nexus.</p>
            <img src="/images/landing/workspace.png" alt="Workspace desk with a keyboard and notebook" className="h-44 w-full rounded-xl object-cover" />
            <div className="mt-4 flex items-center justify-between border-t pt-3 text-xs font-medium text-muted-foreground">
              <span>118 likes, 24 comments</span>
              <span className="rounded-full bg-muted px-2.5 py-1 text-muted-foreground">Article linked</span>
            </div>
          </article>
        </div>
      </section>

      {/* Condensed Feature Sections -> /features */}
      <section className="border-t border-border/70 bg-muted/20">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="max-w-2xl space-y-2">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                What you can do on Nexus
              </h2>
              <p className="text-sm text-muted-foreground sm:text-base">
                Everything you need to share, talk, and grow a community in one place.
              </p>
            </div>
            <Button variant="outline" size="sm" render={<Link to="/features" />} nativeButton={false}>
              View all features
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>

          {/* Stack cards on phones; add columns as the screen gets wider. */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
            {FEATURE_SECTIONS.map(({ icon: Icon, title, description, cta }) => (
              <article
                key={title}
                className="flex min-w-0 flex-col justify-between space-y-5 rounded-2xl border border-border/70 bg-card p-5 transition-colors hover:border-border md:p-6"
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-800 dark:bg-teal-950/45 dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>

                <Link
                  to="/features"
                  className="inline-flex items-center gap-1.5 text-sm font-medium nexus-accent hover:underline"
                >
                  {cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Basic Tech Stack Section -> /tech-stack */}
      <section className="border-t">
        <div className="mx-auto max-w-6xl px-4 py-16">
          <div className="flex flex-col justify-between gap-8 rounded-2xl border border-border/70 bg-card p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-semibold nexus-accent">
                <Code2 className="h-4 w-4" />
                Tech Stack
              </div>
              <h2 className="text-2xl font-bold tracking-tight">
                Built with a modern, type-safe MERN stack
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
                Powered by React, TypeScript, Redux Toolkit, and TanStack Query on the frontend,
                with Express, MongoDB, JWT access/refresh token rotation, Socket.IO, Cloudinary,
                and Zod on the backend.
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                {TECH_SUMMARY.map((item) => (
                  <Badge key={item} variant="secondary" className="text-xs font-normal">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="mt-2 shrink-0 lg:mt-0">
              <Button size="lg" render={<Link to="/tech-stack" />} nativeButton={false}>
                Explore Tech Stack
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Community Blog Section */}
      <section className="border-t border-border/70 bg-muted/20">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-16">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
                Community Blog
              </h2>
              <p className="text-sm text-muted-foreground">
                Read articles written by Nexus authors, or apply to become an author yourself.
              </p>
            </div>
            <Button variant="outline" size="sm" render={<Link to="/blog" />} nativeButton={false}>
              Go to Blog
              <ArrowRight className="ml-1.5 h-3.5 w-3.5" />
            </Button>
          </div>

          {blogsLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-72 w-full rounded-xl" />
              ))}
            </div>
          ) : latestBlogs.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-border/70 bg-card p-8 text-center">
              <p className="text-sm text-muted-foreground">
                No articles published yet. Visit the blog page to explore or start writing.
              </p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
