import { Link, Outlet } from "react-router-dom";
import { InkFlowLogo } from "@/assets/InkFlowLogo";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";

export function PublicLayout() {
  const { isAuthenticated, user } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50/80 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-6">
            <Link to="/explore" className="shrink-0">
              <InkFlowLogo />
            </Link>
            <nav className="hidden items-center gap-5 text-sm font-medium sm:flex">
              <Link
                to="/explore"
                className="text-slate-700 transition-colors hover:text-violet-700"
              >
                Explore
              </Link>
              {isAuthenticated && (
                <Link
                  to="/"
                  className="text-slate-500 transition-colors hover:text-slate-900"
                >
                  Dashboard
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            {isAuthenticated ? (
              <>
                <Link to="/write">
                  <Button size="sm">Write Blog</Button>
                </Link>
                <Link to="/">
                  <Button variant="outline" size="sm">
                    @{user?.username}
                  </Button>
                </Link>
              </>
            ) : (
              <>
                <Link to="/login">
                  <Button variant="ghost" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button size="sm">Get Started</Button>
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
