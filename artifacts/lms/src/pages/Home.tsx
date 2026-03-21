import { useGetSubjects } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, ArrowRight, PlayCircle, Loader2 } from "lucide-react";

export default function Home() {
  const { data: subjects, isLoading, error } = useGetSubjects();
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Section */}
      <section className="relative pt-24 pb-32 overflow-hidden border-b border-border/50">
        <div className="absolute inset-0 z-0">
          <img 
            src={`${import.meta.env.BASE_URL}images/hero-bg.png`} 
            alt="Abstract geometric background" 
            className="w-full h-full object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/40 via-background/80 to-background backdrop-blur-[2px]" />
        </div>
        
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary font-medium text-sm mb-8 animate-slide-up border border-primary/20">
            <SparkleIcon /> Transform Your Future
          </div>
          <h1 className="font-display text-5xl md:text-7xl font-bold tracking-tight text-foreground mb-6 max-w-4xl mx-auto animate-slide-up" style={{ animationDelay: "100ms" }}>
            Master New Skills with <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-accent">Interactive Learning</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 animate-slide-up" style={{ animationDelay: "200ms" }}>
            Elevate your career with our premium courses. Industry-leading experts, interactive video lessons, and an AI assistant to guide you every step of the way.
          </p>
          
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slide-up" style={{ animationDelay: "300ms" }}>
            {!isAuthenticated ? (
              <Link href="/register" className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 w-full sm:w-auto justify-center">
                Start Learning Now <ArrowRight className="w-5 h-5" />
              </Link>
            ) : (
              <Link href="/profile" className="px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg shadow-xl shadow-primary/25 hover:shadow-2xl hover:shadow-primary/30 hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 w-full sm:w-auto justify-center">
                Go to Dashboard <ArrowRight className="w-5 h-5" />
              </Link>
            )}
            <a href="#courses" className="px-8 py-4 rounded-xl bg-white dark:bg-secondary text-foreground font-semibold text-lg shadow-lg shadow-black/5 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex items-center gap-2 w-full sm:w-auto justify-center border border-border">
              Explore Courses
            </a>
          </div>
        </div>
      </section>

      {/* Courses Grid */}
      <section id="courses" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="flex items-center justify-between mb-10">
          <h2 className="font-display text-3xl font-bold text-foreground">Featured Programs</h2>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white dark:bg-card rounded-2xl p-6 shadow-xl shadow-black/5 border border-border/50 h-[320px] flex flex-col">
                <div className="w-16 h-16 rounded-xl bg-secondary/50 animate-pulse mb-6" />
                <div className="h-8 bg-secondary/50 rounded-lg w-3/4 mb-4 animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded-md w-full mb-2 animate-pulse" />
                <div className="h-4 bg-secondary/50 rounded-md w-2/3 mb-auto animate-pulse" />
                <div className="h-12 bg-secondary/50 rounded-xl w-full mt-6 animate-pulse" />
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-20 bg-destructive/5 rounded-2xl border border-destructive/20 text-destructive">
            <p className="font-semibold text-lg">Failed to load courses</p>
            <p className="mt-2 opacity-80">Please check your connection and try again.</p>
          </div>
        ) : subjects?.length === 0 ? (
          <div className="text-center py-24 bg-white dark:bg-card rounded-2xl border border-border/50 shadow-sm">
            <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="font-display text-xl font-semibold text-foreground">No courses available yet</h3>
            <p className="text-muted-foreground mt-2">Check back soon for exciting new content!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {subjects?.map((subject, idx) => (
              <div 
                key={subject.id} 
                className="group flex flex-col bg-white dark:bg-card rounded-2xl p-8 shadow-lg shadow-black/5 border border-border hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/30 transition-all duration-500 hover:-translate-y-1 animate-slide-up"
                style={{ animationDelay: `${idx * 100}ms` }}
              >
                <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-500">
                  <BookOpen className="w-7 h-7 text-primary" />
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-3 leading-tight group-hover:text-primary transition-colors duration-300">
                  {subject.title}
                </h3>
                <p className="text-muted-foreground mb-8 line-clamp-3 leading-relaxed flex-1">
                  {subject.description}
                </p>
                <Link 
                  href={`/subjects/${subject.id}`}
                  className="w-full py-3.5 rounded-xl font-semibold text-center flex items-center justify-center gap-2 bg-secondary text-foreground group-hover:bg-primary group-hover:text-primary-foreground transition-colors duration-300"
                >
                  <PlayCircle className="w-5 h-5" />
                  {isAuthenticated ? "Continue Learning" : "View Course Details"}
                </Link>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function SparkleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M12 2L14.8 9.2L22 12L14.8 14.8L12 22L9.2 14.8L2 12L9.2 9.2L12 2Z" fill="currentColor" />
    </svg>
  );
}
