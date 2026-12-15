import { Link } from "react-router-dom";
import {
  ArrowRight,
  Bell,
  Heart,
  ImagePlus,
  Mail,
  MapPin,
  MessageCircle,
  Music,
  PenLine,
  Shield,
  UserPlus,
} from "lucide-react";
import { useAppSelector } from "@/app/hooks";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export function FeaturesPage() {
  const user = useAppSelector((s) => s.auth.user);

  return (
    <div className="bg-background text-foreground">
      {/* Header */}
      <section className="border-b bg-muted/30">
        <div className="mx-auto max-w-6xl space-y-4 px-4 py-14">
          <Badge variant="secondary" className="px-3 py-1 text-xs">
            Features
          </Badge>
          <h1 className="max-w-3xl text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">
            Everything you can do on Nexus
          </h1>
          <p className="max-w-2xl text-base text-muted-foreground sm:text-lg">
            From sharing media and music on posts to real-time chat, email notifications, and
            community moderation.
          </p>
          <div className="flex flex-wrap gap-3 pt-1">
            <Button render={<Link to={user ? "/feed" : "/signup"} />} nativeButton={false}>
              {user ? "Open your feed" : "Create an account"}
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button variant="outline" render={<Link to="/tech-stack" />} nativeButton={false}>
              View Tech Stack
            </Button>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 py-14">
        <div className="grid gap-6 md:grid-cols-2">
          {/* Card 1: Create Posts */}
          <section className="flex flex-col justify-between space-y-6 rounded-xl border bg-card p-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <ImagePlus className="h-4 w-4" />
                Create Posts
              </div>
              <h2 className="text-xl font-bold">
                Upload media, music, and share your location
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Share photos, videos, documents, and audio tracks with a built-in music player. Drop
                a pin on an interactive map to attach your location, tag your friends with{" "}
                <span className="font-medium text-foreground">@mentions</span>, and add{" "}
                <span className="font-medium text-foreground">#hashtags</span> to connect with a
                global audience on the Explore feed.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border bg-background p-3.5">
                <Music className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Music & Media</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Photos, videos, audio player & files
                </p>
              </div>
              <div className="rounded-lg border bg-background p-3.5">
                <MapPin className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Map Locations</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Interactive pin picker on posts
                </p>
              </div>
            </div>
          </section>

          {/* Card 2: Like & Comment */}
          <section className="flex flex-col justify-between space-y-6 rounded-xl border bg-card p-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Heart className="h-4 w-4" />
                Engage & Discuss
              </div>
              <h2 className="text-xl font-bold">
                Like, reply, and unlock media comments
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Like your favorite posts and join nested comment threads. You can reply directly to
                any comment, tag friends inside comments, and{" "}
                <span className="font-medium text-foreground">
                  unlock media comments when you invite 5 people
                </span>{" "}
                to Nexus.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border bg-background p-3.5">
                <MessageCircle className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Nested Replies</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Reply to comments & tag friends
                </p>
              </div>
              <div className="rounded-lg border bg-background p-3.5">
                <UserPlus className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">5-Invite Unlock</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Unlock image/video/audio comments
                </p>
              </div>
            </div>
          </section>

          {/* Card 3: Real-Time Chat & Notifications */}
          <section className="flex flex-col justify-between space-y-6 rounded-xl border bg-card p-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Bell className="h-4 w-4" />
                Real-Time & Email
              </div>
              <h2 className="text-xl font-bold">
                Real-time chat with friends and instant notifications
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Chat live with friends with online green-dot indicators, typing status, date
                separators, and media or location sharing. Receive real-time notifications in the
                app for likes, comments, replies, and follows, plus email notifications.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border bg-background p-3.5">
                <MessageCircle className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Live Chat</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Online status, typing & media
                </p>
              </div>
              <div className="rounded-lg border bg-background p-3.5">
                <Mail className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Email + Push</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Toggleable email & live alerts
                </p>
              </div>
            </div>
          </section>

          {/* Card 4: Moderation, Moderator & Author Applications */}
          <section className="flex flex-col justify-between space-y-6 rounded-xl border bg-card p-6">
            <div className="space-y-3">
              <div className="inline-flex items-center gap-2 text-xs font-medium text-muted-foreground">
                <Shield className="h-4 w-4" />
                Moderation & Community Roles
              </div>
              <h2 className="text-xl font-bold">
                Report content, apply to be a Mod, or become an Author
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Keep the community safe by reporting any post, profile, comment, or blog. Want to
                contribute more? You can{" "}
                <span className="font-medium text-foreground">apply to be a Moderator</span> to help
                review reports and moderate the community, or{" "}
                <span className="font-medium text-foreground">apply to be an Author</span> to write
                and publish blog posts for everyone.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div className="rounded-lg border bg-background p-3.5">
                <Shield className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Moderation</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Report content or apply as Mod
                </p>
              </div>
              <div className="rounded-lg border bg-background p-3.5">
                <PenLine className="mb-1.5 h-4 w-4 text-muted-foreground" />
                <p className="text-sm font-medium">Author Studio</p>
                <p className="mt-0.5 text-xs text-muted-foreground">
                  Apply to write community blogs
                </p>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
