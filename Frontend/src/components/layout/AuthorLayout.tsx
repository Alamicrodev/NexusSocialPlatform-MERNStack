import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";
import { ArrowLeft, PenSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getAuthorOrigin } from "@/lib/navigation";

export function AuthorLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const normalizedPath = location.pathname.replace(/\/+$/, "");
  const isEditorPage = normalizedPath.startsWith("/author/new") || normalizedPath.startsWith("/author/edit");

  const handleBack = () => {
    if (isEditorPage) {
      navigate("/author");
      return;
    }

    navigate(getAuthorOrigin("/feed"));
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b bg-card">
        <div className="mx-auto flex max-w-4xl items-center gap-3 px-4 py-3">
          <button onClick={handleBack} aria-label="Go back"
            className="rounded-md p-1.5 text-muted-foreground hover:cursor-pointer hover:bg-muted">
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Link to="/author" className="text-lg font-semibold">Author studio</Link>
          <Button size="sm" className="ml-auto" render={<Link to="/author/new" />} nativeButton={false}>
            <PenSquare className="mr-2 h-4 w-4" />
            New post
          </Button>
        </div>
      </header>
      <main className="mx-auto max-w-4xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}