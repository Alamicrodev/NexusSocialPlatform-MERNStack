import { Link } from "react-router-dom";
import {
  ArrowRight,
  Boxes,
  CloudUpload,
  Cpu,
  Database,
  FileCode2,
  KeyRound,
  Radio,
  RefreshCw,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const STACK_GROUPS = [
  {
    title: "Frontend",
    items: [
      "React 19 + TypeScript",
      "Vite 8",
      "Redux Toolkit (Auth State)",
      "TanStack Query v5 (Server Cache)",
      "React Router v7",
      "React Hook Form + Zod",
      "Tailwind CSS v4 + shadcn/ui",
      "Tiptap Rich Editor",
      "Leaflet Maps",
      "Socket.IO Client",
    ],
  },
  {
    title: "Backend",
    items: [
      "Node.js + Express + TypeScript",
      "MongoDB + Mongoose",
      "JWT (Access + Refresh Rotation)",
      "Socket.IO Server",
      "Cloudinary + Multer",
      "Zod + zod-to-openapi",
      "Swagger UI (/api/v1/docs)",
      "Nodemailer + node-cron",
      "Stripe Checkout + Webhooks",
      "Helmet, CORS, Rate Limiting",
    ],
  },
];

const ARCHITECTURE_CARDS = [
  {
    icon: KeyRound,
    title: "JWT Access & Refresh Token Lifecycle",
    summary:
      "Short-lived 15-minute access tokens live only in Redux memory (never localStorage). Long-lived 30-day refresh tokens stay in httpOnly cookies and rotate atomically in MongoDB. If multiple requests fail with 401 at once, Axios queues them behind a single refresh call and retries them automatically.",
  },
  {
    icon: RefreshCw,
    title: "Redux Toolkit + TanStack Query Split",
    summary:
      "Redux Toolkit strictly manages auth/session state (user, accessToken, isInitialized). TanStack Query handles all server data: infinite-scroll feeds, comments, chat messages, blogs, optimistic updates, and cache invalidation.",
  },
  {
    icon: Database,
    title: "MongoDB Relationships & Indexing",
    summary:
      "Follows use a dedicated M:N join collection with a unique { follower, following } index. Comments use a self-referencing parent field for lazy-loaded reply threads. Conversations embed Message subdocuments with compound participant indexes.",
  },
  {
    icon: Radio,
    title: "Socket.IO for Live Chat & Presence",
    summary:
      "Every Socket.IO handshake is verified with JWT middleware. Connected users join personal rooms for notifications and conversation rooms for live typing indicators, online/offline presence, and instant message updates.",
  },
  {
    icon: CloudUpload,
    title: "Cloudinary Media Streaming",
    summary:
      "Multer validates file types and sizes in memory (images, video, audio, documents) and streams buffers directly to Cloudinary without saving temp files on disk, tracking publicId for clean deletion.",
  },
  {
    icon: FileCode2,
    title: "Type Safety with Zod & OpenAPI",
    summary:
      "Zod schemas validate every API request on the backend, infer TypeScript types via z.infer, power React Hook Form validation on the frontend, and generate live Swagger/OpenAPI documentation.",
  },
  {
    icon: Boxes,
    title: "Modular Feature-Based Code",
    summary:
      "Both backend (modules/<domain>/{routes,controller,service,validation}) and frontend (features/<domain>/{api,hooks,components,pages}) are organized by feature so each domain stays clean and easy to maintain.",
  },
];

export function TechStackPage() {
  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <section className="border-b border-border/70 bg-background">
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-14">
          <Badge variant="secondary" className="gap-1.5 border border-teal-700/20 bg-teal-50 px-3 py-1 text-xs text-teal-800 dark:border-teal-800 dark:bg-teal-950/45 dark:text-teal-200">
            <Cpu className="h-3.5 w-3.5" />
            Tech Stack
          </Badge>
          <h1 className="max-w-3xl font-heading text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            How Nexus is built under the hood
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            A clear look at the technologies, data modeling, authentication flow, and real-time
            architecture powering Nexus.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button render={<Link to="/features" />} nativeButton={false}>
              Explore Features
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="outline" render={<Link to="/explore" />} nativeButton={false}>
              Browse Live App
            </Button>
          </div>
        </div>
      </section>

      {/* Stack Badges */}
      <section className="mx-auto max-w-6xl px-4 py-12">
        <div className="grid gap-6 md:grid-cols-2">
          {STACK_GROUPS.map((group) => (
            <div key={group.title} className="space-y-4 rounded-2xl border border-border/70 bg-card p-6">
              <h2 className="text-lg font-semibold">{group.title}</h2>
              <div className="flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <Badge key={item} variant="secondary" className="px-2.5 py-1 text-xs font-normal">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Architecture Cards */}
      <section className="border-t border-border/70 bg-muted/20">
        <div className="mx-auto max-w-6xl space-y-8 px-4 py-14">
          <div className="max-w-2xl space-y-2">
            <h2 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Key Engineering Decisions
            </h2>
            <p className="text-sm text-muted-foreground sm:text-base">
              How authentication, state, database relationships, real-time sockets, media, and
              validation work together.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {ARCHITECTURE_CARDS.map(({ icon: Icon, title, summary }) => (
              <article key={title} className="space-y-3 rounded-2xl border border-border/70 bg-card p-6 transition-colors hover:border-border">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-800 dark:bg-teal-950/45 dark:text-teal-300">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-semibold">{title}</h3>
                </div>
                <p className="text-sm leading-relaxed text-muted-foreground">{summary}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
