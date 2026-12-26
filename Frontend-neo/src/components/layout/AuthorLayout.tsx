import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthorOrigin } from "@/lib/navigation";

export function AuthorLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  const normalizedPath = location.pathname.replace(/\/+$/, "");
  const isEditorPage = normalizedPath.startsWith("/author/new") || normalizedPath.startsWith("/author/edit");

  const handleBack = () => navigate(isEditorPage ? "/author" : getAuthorOrigin("/feed"));

  return (
    <div className="min-h-screen bg-background text-foreground">
      {!isEditorPage && (
        <header className="border-b bg-card">
          <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-4 md:px-8">
            <button type="button" onClick={handleBack} aria-label="Go back" className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-heading text-xl font-bold tracking-tight sm:text-2xl">Author workspace</h1>
              <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground sm:text-sm">Manage drafts, published articles, and moderation review requests.</p>
            </div>
            <Button size="sm" className="ml-auto h-10 shrink-0" render={<Link to="/author/new" />} nativeButton={false}>
              <PenSquare className="mr-2 h-4 w-4" />New article
            </Button>
          </div>
        </header>
      )}
      <main className={isEditorPage ? "mx-auto max-w-5xl px-4 md:px-8" : "mx-auto max-w-6xl px-4 py-5 md:px-8 md:py-6"}>
        <Outlet />
      </main>
    </div>
  );
}
