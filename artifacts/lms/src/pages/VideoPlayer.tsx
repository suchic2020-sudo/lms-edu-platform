import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { useGetSubjectTree, useGetVideo, useUpdateProgress } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useQueryClient } from "@tanstack/react-query";
import { extractYoutubeId } from "@/lib/utils";
import { Chatbot } from "@/components/Chatbot";
import { ChevronLeft, ChevronRight, CheckCircle, Menu, X, PlayCircle, Lock } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export default function VideoPlayer() {
  const [, params] = useRoute("/subjects/:subjectId/video/:videoId");
  const [, setLocation] = useLocation();
  const subjectId = parseInt(params?.subjectId || "0");
  const videoId = parseInt(params?.videoId || "0");
  
  const { isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation("/login");
    }
  }, [isAuthenticated, setLocation]);

  const { data: tree, isLoading: loadingTree } = useGetSubjectTree(subjectId, { query: { enabled: !!subjectId } });
  const { data: video, isLoading: loadingVideo } = useGetVideo(videoId, { query: { enabled: !!videoId } });
  
  const { mutate: updateProgress, isPending: updating } = useUpdateProgress({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: [`/api/videos/${videoId}`] });
        queryClient.invalidateQueries({ queryKey: [`/api/subjects/${subjectId}/tree`] });
        queryClient.invalidateQueries({ queryKey: [`/api/progress/${subjectId}`] });
        toast.success("Progress saved!");
        
        // Auto advance if next video exists
        if (video?.next_video_id) {
          setTimeout(() => {
            setLocation(`/subjects/${subjectId}/video/${video.next_video_id}`);
          }, 1500);
        }
      }
    }
  });

  const handleMarkComplete = () => {
    if (!video) return;
    updateProgress({
      videoId,
      data: { is_completed: true, last_position_seconds: 0 }
    });
  };

  if (!isAuthenticated) return null;

  return (
    <div className="flex h-[calc(100vh-5rem)] bg-background overflow-hidden relative">
      
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar Navigation */}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-50 w-80 bg-white dark:bg-card border-r border-border shadow-2xl transform transition-transform duration-300 ease-in-out lg:relative lg:translate-x-0 flex flex-col h-full",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        <div className="p-5 border-b border-border flex justify-between items-center bg-secondary/30">
          <h2 className="font-display font-bold text-lg text-foreground line-clamp-1">
            {tree?.title || "Course Curriculum"}
          </h2>
          <button className="lg:hidden p-2 rounded-lg hover:bg-secondary" onClick={() => setSidebarOpen(false)}>
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-6">
          {loadingTree ? (
            <div className="space-y-4 animate-pulse">
              {[1, 2, 3].map(i => <div key={i} className="h-16 bg-secondary/50 rounded-xl" />)}
            </div>
          ) : (
            tree?.sections.map((section, sIdx) => (
              <div key={section.id} className="space-y-2">
                <h3 className="font-semibold text-sm text-foreground uppercase tracking-wider px-2">Section {sIdx + 1}: {section.title}</h3>
                <div className="space-y-1">
                  {section.videos.map(v => {
                    const isCurrent = v.id === videoId;
                    return v.locked ? (
                      <div key={v.id} className="flex items-center gap-3 p-3 rounded-xl opacity-60 bg-transparent cursor-not-allowed" onClick={() => toast.error("Please complete previous lessons first.")}>
                        <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                          <Lock className="w-3.5 h-3.5 text-muted-foreground" />
                        </div>
                        <span className="text-sm font-medium line-clamp-2 text-muted-foreground">{v.title}</span>
                      </div>
                    ) : (
                      <Link key={v.id} href={`/subjects/${subjectId}/video/${v.id}`} onClick={() => setSidebarOpen(false)}>
                        <div className={cn(
                          "flex items-center gap-3 p-3 rounded-xl transition-all duration-200 cursor-pointer",
                          isCurrent ? "bg-primary/10 border border-primary/20" : "hover:bg-secondary"
                        )}>
                          <div className={cn(
                            "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2",
                            v.is_completed ? "bg-green-500 border-green-500" : isCurrent ? "border-primary bg-primary text-white" : "border-muted-foreground/30 text-muted-foreground"
                          )}>
                            {v.is_completed ? <CheckCircle className="w-4 h-4 text-white" /> : <PlayCircle className="w-4 h-4" />}
                          </div>
                          <span className={cn("text-sm font-medium line-clamp-2", isCurrent ? "text-primary font-semibold" : "text-foreground")}>
                            {v.title}
                          </span>
                        </div>
                      </Link>
                    )
                  })}
                </div>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto bg-slate-50 dark:bg-background">
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          
          {/* Top Bar with Mobile Toggle */}
          <div className="flex items-center gap-4 mb-6">
            <button className="lg:hidden p-2 rounded-xl bg-white border border-border shadow-sm hover:bg-secondary transition-colors" onClick={() => setSidebarOpen(true)}>
              <Menu className="w-5 h-5 text-foreground" />
            </button>
            <Link href={`/subjects/${subjectId}`} className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors flex items-center gap-1">
              <ChevronLeft className="w-4 h-4" /> Back to Subject
            </Link>
          </div>

          {loadingVideo ? (
            <div className="w-full aspect-video rounded-2xl bg-secondary/50 animate-pulse border border-border" />
          ) : !video ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-border shadow-sm">
              <p className="text-lg font-semibold text-destructive">Video not found or access denied.</p>
            </div>
          ) : (
            <div className="animate-fade-in">
              {/* Video Player Box */}
              <div className="bg-black rounded-2xl overflow-hidden shadow-2xl shadow-black/20 ring-1 ring-border/50">
                <div className="w-full aspect-video relative">
                  <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`https://www.youtube.com/embed/${extractYoutubeId(video.youtube_url)}?rel=0&autoplay=0&showinfo=0`}
                    title={video.title}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              </div>

              {/* Video Details & Actions */}
              <div className="mt-8 bg-white dark:bg-card rounded-2xl p-6 md:p-8 shadow-lg shadow-black/5 border border-border/60">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  <div className="flex-1">
                    <h1 className="font-display text-2xl md:text-3xl font-bold text-foreground mb-3">{video.title}</h1>
                    {video.description && (
                      <p className="text-muted-foreground leading-relaxed max-w-3xl">{video.description}</p>
                    )}
                  </div>
                  
                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={handleMarkComplete}
                      disabled={video.is_completed || updating}
                      className={cn(
                        "px-6 py-3 rounded-xl font-semibold flex items-center gap-2 transition-all duration-300 shadow-md",
                        video.is_completed 
                          ? "bg-green-100 text-green-700 shadow-none cursor-default border border-green-200" 
                          : "bg-primary text-primary-foreground hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/25 hover:-translate-y-0.5"
                      )}
                    >
                      <CheckCircle className="w-5 h-5" />
                      {video.is_completed ? "Completed" : updating ? "Saving..." : "Mark as Complete"}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between mt-10 pt-6 border-t border-border">
                  {video.prev_video_id ? (
                    <Link href={`/subjects/${subjectId}/video/${video.prev_video_id}`} className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-foreground bg-secondary hover:bg-secondary/80 transition-colors">
                      <ChevronLeft className="w-4 h-4" /> Previous Lesson
                    </Link>
                  ) : <div />}
                  
                  {video.next_video_id ? (
                    <Link href={`/subjects/${subjectId}/video/${video.next_video_id}`} className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-foreground bg-secondary hover:bg-secondary/80 transition-colors">
                      Next Lesson <ChevronRight className="w-4 h-4" />
                    </Link>
                  ) : (
                    <Link href={`/subjects/${subjectId}`} className="flex items-center gap-2 px-5 py-2.5 rounded-xl font-medium text-primary bg-primary/10 hover:bg-primary/20 transition-colors">
                      Complete Subject <CheckCircle className="w-4 h-4" />
                    </Link>
                  )}
                </div>
              </div>

              {/* Chatbot Section */}
              <Chatbot />
              
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
