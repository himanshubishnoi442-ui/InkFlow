import { Bell, LogOut, Menu, Plus, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/context/AuthContext";

interface NavbarProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileMenu: () => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return name.slice(0, 2).toUpperCase() || "IF";
}

export function Navbar({
  searchQuery,
  onSearchChange,
  onOpenMobileMenu,
}: NavbarProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const displayName = user?.full_name || user?.username || "Writer";
  const firstName = displayName.split(" ")[0];
  const initials = getInitials(displayName);

  const handleLogout = async () => {
    await logout();
    navigate("/login", { replace: true });
  };

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200/80 bg-white/95 px-4 backdrop-blur-sm sm:px-6 lg:px-8">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800 lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="hidden sm:block">
          <h1 className="text-sm font-semibold text-slate-900">
            Welcome back, {firstName}
          </h1>
          <p className="text-xs text-slate-500">
            Here is what&apos;s happening with your publication today.
          </p>
        </div>
      </div>

      <div className="flex flex-1 items-center justify-end gap-3">
        <div className="relative w-full max-w-[160px] sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search posts, tags..."
            className="pl-9"
            aria-label="Search posts"
          />
        </div>

        <button
          type="button"
          className="relative rounded-lg border border-slate-200/80 bg-white p-2 text-slate-500 transition-colors hover:bg-slate-50 hover:text-slate-800"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell className="h-4 w-4" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-violet-600 ring-2 ring-white" />
        </button>

        <Button
          size="sm"
          onClick={() => navigate("/write")}
          className="hidden sm:inline-flex"
        >
          <Plus className="h-4 w-4" />
          New Blog
        </Button>

        <div className="flex items-center gap-2.5 border-l border-slate-200/80 pl-3">
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-100 text-xs font-semibold text-violet-700">
            {initials}
          </div>
          <div className="hidden text-left md:block">
            <p className="text-xs font-semibold text-slate-800">{displayName}</p>
            <p className="text-[11px] text-slate-400">
              @{user?.username ?? "author"}
            </p>
          </div>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => void handleLogout()}
            aria-label="Sign out"
            title="Sign out"
            className="ml-1 text-slate-500 hover:text-rose-600"
          >
            <LogOut className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </header>
  );
}
