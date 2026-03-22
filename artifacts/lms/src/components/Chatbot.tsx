import { useState, useRef, useEffect } from "react";
import { Bot, Send, User, Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

export function Chatbot() {
  const [messages, setMessages] = useState<{ role: 'user' | 'bot'; text: string }[]>([
    { role: 'bot', text: "Hi! I'm your AI course assistant. Ask me anything about the content in this video or subject." }
  ]);
  const [input, setInput] = useState("");
  const [isPending, setIsPending] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ top: scrollRef.current.scrollHeight, behavior: 'smooth' });
    }
  }, [messages, isPending]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const inputMessage = input.trim();
    setInput("");
    setMessages(prev => [...prev, { role: 'user', text: inputMessage }]);
    setIsPending(true);

    try {
      const token = localStorage.getItem('token') ||
                    localStorage.getItem('lms_token') ||
                    localStorage.getItem('authToken') ||
                    localStorage.getItem('jwt');

      if (!token) {
        setMessages(prev => [...prev, {
          role: 'bot',
          text: 'Please log out and log in again, then try.'
        }]);
        setIsPending(false);
        return;
      }

      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ message: inputMessage })
      });

      const data = await response.json();
      setMessages(prev => [...prev, { role: 'bot', text: data.reply || "Could you rephrase your question?" }]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'bot', text: "Sorry, I'm having trouble connecting right now. Please try again later." }]);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <div className="flex flex-col h-[500px] bg-white dark:bg-card border border-border/60 rounded-2xl shadow-xl overflow-hidden mt-8">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border/50 bg-slate-50/50 dark:bg-slate-900/50">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-accent to-primary flex items-center justify-center shadow-md">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <div>
          <h3 className="font-display font-semibold text-lg text-foreground leading-none mb-1">AI Course Assistant</h3>
          <p className="text-xs text-muted-foreground">Powered by specialized learning models</p>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 space-y-6">
        {messages.map((msg, i) => (
          <div key={i} className={cn("flex w-full", msg.role === 'user' ? "justify-end" : "justify-start")}>
            <div className={cn("flex gap-4 max-w-[85%]", msg.role === 'user' ? "flex-row-reverse" : "flex-row")}>
              <div className={cn(
                "w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center mt-1",
                msg.role === 'user' ? "bg-primary/10" : "bg-accent/10"
              )}>
                {msg.role === 'user' ? <User className="w-4 h-4 text-primary" /> : <Bot className="w-4 h-4 text-accent" />}
              </div>
              <div className={cn(
                "px-5 py-3.5 rounded-2xl text-sm leading-relaxed",
                msg.role === 'user'
                  ? "bg-primary text-primary-foreground rounded-tr-sm shadow-md shadow-primary/20"
                  : "bg-secondary/50 text-foreground rounded-tl-sm border border-border/50"
              )}>
                {msg.text}
              </div>
            </div>
          </div>
        ))}
        {isPending && (
          <div className="flex w-full justify-start">
            <div className="flex gap-4 max-w-[85%]">
              <div className="w-8 h-8 rounded-full bg-accent/10 flex-shrink-0 flex items-center justify-center mt-1">
                <Bot className="w-4 h-4 text-accent" />
              </div>
              <div className="px-5 py-4 rounded-2xl bg-secondary/50 rounded-tl-sm border border-border/50 flex gap-1.5 items-center">
                <div className="w-2 h-2 rounded-full bg-accent/40 animate-bounce" style={{ animationDelay: '0ms' }} />
                <div className="w-2 h-2 rounded-full bg-accent/60 animate-bounce" style={{ animationDelay: '150ms' }} />
                <div className="w-2 h-2 rounded-full bg-accent/80 animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 bg-white dark:bg-card border-t border-border/50">
        <form onSubmit={handleSubmit} className="relative flex items-center">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a question about this topic..."
            className="w-full pl-5 pr-14 py-4 rounded-xl bg-secondary/30 border border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
            disabled={isPending}
          />
          <button
            type="submit"
            disabled={!input.trim() || isPending}
            className="absolute right-2 p-2.5 rounded-lg bg-primary text-primary-foreground shadow-md shadow-primary/20 disabled:opacity-50 disabled:shadow-none hover:bg-primary/90 hover:scale-105 transition-all duration-200"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
