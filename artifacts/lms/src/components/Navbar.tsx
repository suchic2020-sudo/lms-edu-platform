import { Link, useLocation } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, User, LogOut, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const [location] = useLocation();

  const isAuthPage = location === "/login" || location === "/register";

  if (isAuthPage) return null;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/" className="flex items-center gap-3 group">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-lg shadow-primary/25 group-hover:scale-105 transition-transform duration-300">
                <BookOpen className="w-5 h-5 text-white" />
              </div>
              <span className="font-display font-bold text-2xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-foreground to-foreground/70">
                LMS Platform
              </span>
            </Link>
            
            {isAuthenticated && (
              <nav className="hidden md:flex items-center gap-1">
                <Link href="/" className={cn(
                  "px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200",
                  location === "/" ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                )}>
                  Dashboard
                </Link>
              </nav>
            )}
          </div>

          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <Link href="/profile" className="flex items-center gap-2 px-3 py-2 rounded-xl hover:bg-secondary transition-colors duration-200">
                  <div className="w-8 h-8 rounded-full bg-primary/15 flex items-center justify-center">
                    <User className="w-4 h-4 text-primary" />
                  </div>
                  <div className="hidden sm:block text-left">
                    <p className="text-sm font-semibold text-foreground leading-none">{user?.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">Student</p>
                  </div>
                </Link>
                <div className="w-px h-8 bg-border/60 mx-1"></div>
                <button
                  onClick={logout}
                  className="p-2.5 rounded-xl text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors duration-200"
                  aria-label="Logout"
                >
                  <LogOut className="w-5 h-5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3">
                <Link href="/login" className="px-5 py-2.5 rounded-xl font-semibold text-sm text-foreground hover:bg-secondary transition-all duration-200">
                  Sign In
                </Link>
                <Link href="/register" className="px-5 py-2.5 rounded-xl font-semibold text-sm bg-foreground text-background shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300">
                  Get Started
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
