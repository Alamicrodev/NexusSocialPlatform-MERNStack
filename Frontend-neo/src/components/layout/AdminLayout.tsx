import { NavLink, Outlet, useLocation, Link } from "react-router-dom";
import { ArrowLeft, BarChart3, Users, Mail, Shield } from "lucide-react";
import { useAppSelector } from "@/app/hooks";
import { cn } from "@/lib/utils";

const tabs = [
  { to: "/admin/reports", label: "Reports", roles: ["admin", "moderator"], icon: BarChart3 },
  { to: "/admin/reports?type=blog", label: "Blog review", roles: ["admin", "moderator"], icon: Shield, blogReview: true },
  { to: "/admin/users", label: "Users", roles: ["admin"], icon: Users },
  { to: "/admin/emails", label: "Bulk email", roles: ["admin"], icon: Mail },
];

export function AdminLayout() {
  const location = useLocation();
  const role = useAppSelector((state) => state.auth.user?.role);
  const visibleTabs = tabs.filter((tab) => role && tab.roles.includes(role));
  const isUsers = location.pathname.includes("users");
  const isEmails = location.pathname.includes("emails");
  const isBlogReview = location.pathname.includes("/blog/") || location.search.includes("type=blog");
  const pageTitle = isUsers ? "User management" : isEmails ? "Community email" : isBlogReview ? "Blog review" : "Moderation reports";
  const pageDescription = isUsers
    ? "Search accounts and manage roles, permissions, and bans."
    : isEmails
      ? "Send community announcements to everyone or a selected audience."
      : isBlogReview
        ? "Review reported articles and author republish requests."
        : "Review flagged posts, comments, profiles, and blog articles.";

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-4 sm:py-5 md:px-8">
          <Link to="/feed" aria-label="Back to feed" title="Back to feed" className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            <ArrowLeft className="h-5 w-5" />
          </Link>
          <div className="min-w-0">
            <p className="nexus-mono text-[11px] font-semibold uppercase tracking-[.16em] nexus-accent sm:text-xs">Nexus Admin</p>
            <h1 className="font-heading text-2xl font-bold tracking-tight sm:text-3xl">{pageTitle}</h1>
            <p className="mt-1 text-xs leading-relaxed text-muted-foreground sm:text-sm">{pageDescription}</p>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-5 md:flex-row md:px-8 md:py-6">
        <nav aria-label="Admin navigation" className="flex min-w-0 gap-1 overflow-x-auto rounded-2xl border bg-card p-2 md:sticky md:top-6 md:w-64 md:shrink-0 md:flex-col md:self-start md:overflow-visible">
          {visibleTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink key={tab.to} to={tab.to} replace
                className={({ isActive }) => cn(
                  "flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:text-sm md:w-full md:gap-3 md:px-3 md:py-2.5",
                  (tab.blogReview ? isBlogReview : isActive && !isBlogReview)
                    ? "bg-muted text-foreground"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}>
                <Icon className="h-4 w-4 shrink-0" />{tab.label}
              </NavLink>
            );
          })}
        </nav>

        <main className="min-w-0 flex-1 pb-[calc(5.5rem+env(safe-area-inset-bottom))] md:pb-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
