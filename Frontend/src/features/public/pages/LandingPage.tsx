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
      "Upload photos, videos, music, and documents, share your location on a map, tag friends, and use #hashtags to reach a global audience. Like posts, reply to comments, and unlock media comments when you invite 5 people.",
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
  "Tailwind CSS & shadcn/ui",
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
      <section className="mx-auto max-w-6xl px-4 py-16 md:py-24">
        <div className="max-w-3xl space-y-6">
          <Badge variant="secondary" className="px-3 py-1 text-xs">
            Social Network · Real-Time Chat · Community Blog
          </Badge>

          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">
            Share posts, chat live with friends, and publish stories on Nexus.
          </h1>

          <p className="text-base text-muted-foreground sm:text-lg">
            Nexus is a social media and blogging platform where you can post photos, music, and
            locations, connect through hashtags and comments, message friends in real time, and
            read or write community articles.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            {user ? (
              <Button size="lg" render={<Link to="/feed" />} nativeButton={false}>
                Go to your feed
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            ) : (
              <Button size="lg" render={<Link to="/signup" />} nativeButton={false}>
                Get started
                <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            )}
            <Button size="lg" variant="outline" render={<Link to="/features" />} nativeButton={false}>
              Explore features
            </Button>
            <Button size="lg" variant="ghost" render={<Link to="/explore" />} nativeButton={false}>
              Browse public feed
            </Button>
          </div>
        </div>
      </section>

      {/* Condensed Feature Sections -> /features */}
      <section className="border-t bg-muted/30">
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

          <div className="flex gap-4 overflow-x-auto pb-2 snap-x snap-mandatory md:grid md:grid-cols-3 md:gap-6 md:overflow-visible md:pb-0">
            {FEATURE_SECTIONS.map(({ icon: Icon, title, description, cta }) => (
              <article
                key={title}
                className="flex min-w-[46%] shrink-0 snap-start flex-col justify-between space-y-5 rounded-xl border bg-card p-5 sm:min-w-[44%] md:min-w-0 md:p-6"
              >
                <div className="space-y-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-muted text-foreground">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-lg font-semibold">{title}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{description}</p>
                </div>

                <Link
                  to="/features"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-foreground hover:underline"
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
          <div className="flex flex-col justify-between gap-8 rounded-2xl border bg-card p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="max-w-2xl space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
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
      <section className="border-t bg-muted/30">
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
                <Skeleton key={i} className="h-72 w-full rounded-lg" />
              ))}
            </div>
          ) : latestBlogs.length > 0 ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {latestBlogs.map((blog) => (
                <BlogCard key={blog._id} blog={blog} />
              ))}
            </div>
          ) : (
            <div className="rounded-xl border bg-card p-8 text-center">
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
