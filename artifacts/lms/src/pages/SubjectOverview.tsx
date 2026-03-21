import { useRoute, Link } from "wouter";
import { useGetSubject, useGetSubjectTree, useGetProgress } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { BookOpen, PlayCircle, Lock, CheckCircle2, ChevronRight, Clock } from "lucide-react";
import { formatTime } from "@/lib/utils";

export default function SubjectOverview() {
  const [, params] = useRoute("/subjects/:id");
  const subjectId = parseInt(params?.id || "0");
  const { isAuthenticated } = useAuth();

  const { data: subject, isLoading: loadingSubject } = useGetSubject(subjectId);
  const { data: tree, isLoading: loadingTree } = useGetSubjectTree(subjectId, { query: { enabled: isAuthenticated && subjectId > 0 } });
  const { data: progress } = useGetProgress(subjectId, { query: { enabled: isAuthenticated && subjectId > 0 } });

  if (loadingSubject) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="w-12 h-12 rounded-full border-4 border-primary/20 border-t-primary animate-spin" />
      </div>
    );
  }

  if (!subject) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <h2 className="text-2xl font-bold text-foreground">Course not found</h2>
        <Link href="/" className="text-primary hover:underline mt-4">Return Home</Link>
      </div>
    );
  }

  const firstVideoId = tree?.sections?.[0]?.videos?.[0]?.id;

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Hero Header */}
      <div className="bg-foreground text-background py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-primary via-transparent to-transparent" />
        <div className="max-w-5xl mx-auto relative z-10">
          <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center mb-6">
            <BookOpen className="w-8 h-8 text-primary-foreground" />
          </div>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-6 tracking-tight text-white">{subject.title}</h1>
          <p className="text-lg text-white/70 max-w-3xl leading-relaxed mb-10">{subject.description}</p>
          
          {isAuthenticated && progress && (
            <div className="bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl p-6 max-w-xl">
              <div className="flex justify-between items-end mb-3">
                <div>
                  <p className="text-white/60 text-sm font-medium uppercase tracking-wider mb-1">YOUR PROGRESS</p>
                  <p className="text-2xl font-bold text-white">{Math.round(progress.percent)}% Completed</p>
                </div>
                <div className="text-right">
                  <p className="text-white/80 text-sm">{progress.completed} of {progress.total} lessons</p>
                </div>
              </div>
              <div className="h-3 w-full bg-white/10 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progress.percent}%` }}
                />
              </div>
            </div>
          )}

          {!isAuthenticated && (
            <Link href="/login" className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-primary text-primary-foreground font-semibold text-lg hover:scale-105 transition-transform duration-300">
              Sign in to Enroll
            </Link>
          )}
        </div>
      </div>

      {/* Curriculum Section */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white dark:bg-card rounded-2xl shadow-xl shadow-black/5 border border-border p-6 md:p-10">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
            <h2 className="font-display text-3xl font-bold text-foreground">Course Curriculum</h2>
            {isAuthenticated && firstVideoId && (
              <Link href={`/subjects/${subject.id}/video/${firstVideoId}`} className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary/10 text-primary font-semibold hover:bg-primary hover:text-white transition-colors duration-300">
                <PlayCircle className="w-5 h-5" /> Start Learning
              </Link>
            )}
          </div>

          {!isAuthenticated ? (
            <div className="text-center py-16 bg-secondary/50 rounded-xl border border-border/50">
              <Lock className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-50" />
              <h3 className="font-semibold text-lg text-foreground mb-2">Curriculum Locked</h3>
              <p className="text-muted-foreground mb-6">Create an account or sign in to view and access all lessons.</p>
              <Link href="/register" className="inline-block px-6 py-3 rounded-xl bg-foreground text-background font-medium hover:bg-foreground/90 transition-colors">
                Create Free Account
              </Link>
            </div>
          ) : loadingTree ? (
            <div className="space-y-4">
              {[1, 2, 3].map(i => (
                <div key={i} className="h-20 bg-secondary/50 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="space-y-6">
              {tree?.sections.map((section, sIdx) => (
                <div key={section.id} className="border border-border rounded-2xl overflow-hidden bg-background">
                  <div className="bg-secondary/40 px-6 py-5 border-b border-border flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold tracking-wider text-primary uppercase mb-1 block">Section {sIdx + 1}</span>
                      <h3 className="font-display font-semibold text-xl text-foreground">{section.title}</h3>
                    </div>
                    <span className="text-sm font-medium text-muted-foreground">{section.videos.length} videos</span>
                  </div>
                  <div className="divide-y divide-border/50">
                    {section.videos.map((video, vIdx) => (
                      <div key={video.id} className={`group flex items-center justify-between p-4 sm:px-6 sm:py-5 hover:bg-secondary/20 transition-colors ${video.locked ? 'opacity-70' : ''}`}>
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center bg-secondary">
                            {video.is_completed ? (
                              <CheckCircle2 className="w-5 h-5 text-green-500" />
                            ) : video.locked ? (
                              <Lock className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <span className="text-sm font-bold text-foreground">{vIdx + 1}</span>
                            )}
                          </div>
                          <div>
                            <p className={`font-medium ${video.is_completed ? 'text-muted-foreground' : 'text-foreground'}`}>
                              {video.title}
                            </p>
                            <div className="flex items-center gap-3 mt-1.5">
                              <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
                                <Clock className="w-3.5 h-3.5" />
                                {formatTime(video.duration_seconds)}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        {!video.locked ? (
                          <Link href={`/subjects/${subject.id}/video/${video.id}`} className="p-2 rounded-full text-primary opacity-0 group-hover:opacity-100 group-hover:bg-primary/10 transition-all -translate-x-4 group-hover:translate-x-0">
                            <ChevronRight className="w-5 h-5" />
                          </Link>
                        ) : (
                          <div className="px-3 py-1 rounded-md bg-secondary text-muted-foreground text-xs font-medium">Locked</div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
