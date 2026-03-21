import { useAuth } from "@/context/AuthContext";
import { useGetProfile } from "@workspace/api-client-react";
import { Link, useLocation } from "wouter";
import { useEffect } from "react";
import { User, Mail, Award, BookOpen, Trophy, ArrowRight } from "lucide-react";

export default function Profile() {
  const { isAuthenticated, logout } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  const { data: profile, isLoading } = useGetProfile({ query: { enabled: isAuthenticated } });

  if (!isAuthenticated) return null;

  const totalCompleted = profile?.progress.reduce((acc, curr) => acc + curr.completed, 0) || 0;
  const activeCoursesCount = profile?.progress.length || 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-background pb-24">
      {/* Header Banner */}
      <div className="h-64 bg-gradient-to-r from-primary via-indigo-600 to-accent relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
      </div>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-24 relative z-10">
        {/* Profile Card */}
        <div className="bg-white dark:bg-card rounded-3xl p-8 shadow-xl shadow-black/5 border border-border mb-8">
          <div className="flex flex-col md:flex-row items-center md:items-start gap-8">
            <div className="w-32 h-32 rounded-2xl bg-gradient-to-br from-primary to-accent p-1 shadow-lg shadow-primary/20 flex-shrink-0">
              <div className="w-full h-full rounded-xl bg-white dark:bg-card flex items-center justify-center">
                <User className="w-12 h-12 text-primary/60" />
              </div>
            </div>
            
            <div className="flex-1 text-center md:text-left pt-2">
              <h1 className="font-display text-3xl font-bold text-foreground mb-2">{profile?.user.name || "Loading..."}</h1>
              <div className="flex items-center justify-center md:justify-start gap-2 text-muted-foreground mb-6">
                <Mail className="w-4 h-4" />
                <span>{profile?.user.email || "loading@email.com"}</span>
              </div>
              
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-4">
                <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-secondary/50 border border-border/50">
                  <div className="p-2 bg-primary/10 rounded-lg text-primary">
                    <BookOpen className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-bold text-foreground leading-none">{activeCoursesCount}</p>
                    <p className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wider">Courses</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 px-5 py-3 rounded-xl bg-secondary/50 border border-border/50">
                  <div className="p-2 bg-accent/10 rounded-lg text-accent">
                    <Award className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <p className="text-xl font-bold text-foreground leading-none">{totalCompleted}</p>
                    <p className="text-xs font-medium text-muted-foreground mt-1 uppercase tracking-wider">Lessons Done</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-shrink-0 w-full md:w-auto mt-4 md:mt-0">
              <button onClick={logout} className="w-full md:w-auto px-6 py-3 rounded-xl font-medium text-destructive bg-destructive/10 hover:bg-destructive/20 transition-colors">
                Sign Out
              </button>
            </div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="mb-6 flex items-center gap-3">
          <Trophy className="w-6 h-6 text-primary" />
          <h2 className="font-display text-2xl font-bold text-foreground">Your Learning Journey</h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[1, 2].map(i => (
              <div key={i} className="h-48 bg-white dark:bg-card rounded-2xl border border-border shadow-sm animate-pulse" />
            ))}
          </div>
        ) : profile?.progress && profile.progress.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {profile.progress.map(prog => (
              <Link key={prog.subject_id} href={`/subjects/${prog.subject_id}`}>
                <div className="group bg-white dark:bg-card rounded-2xl p-6 shadow-md shadow-black/5 border border-border hover:shadow-xl hover:border-primary/30 transition-all duration-300 hover:-translate-y-1 block h-full relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full blur-3xl -mr-10 -mt-10 transition-transform group-hover:scale-150" />
                  
                  <div className="flex justify-between items-start mb-6 relative z-10">
                    <h3 className="font-display font-semibold text-lg text-foreground group-hover:text-primary transition-colors max-w-[80%] leading-tight">
                      {prog.subject_title}
                    </h3>
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
                      <ArrowRight className="w-5 h-5" />
                    </div>
                  </div>

                  <div className="relative z-10">
                    <div className="flex justify-between text-sm font-medium mb-2">
                      <span className="text-muted-foreground">{prog.completed} / {prog.total} Lessons</span>
                      <span className="text-primary">{Math.round(prog.percent)}%</span>
                    </div>
                    <div className="h-2.5 w-full bg-secondary rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-primary to-accent rounded-full transition-all duration-1000 ease-out"
                        style={{ width: `${prog.percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white dark:bg-card rounded-2xl border border-border shadow-sm">
            <BookOpen className="w-16 h-16 text-muted-foreground/50 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground mb-2">No courses started yet</h3>
            <p className="text-muted-foreground mb-6">Explore our catalog and begin your learning journey today.</p>
            <Link href="/" className="px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/20 hover:scale-105 transition-transform inline-block">
              Browse Courses
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
