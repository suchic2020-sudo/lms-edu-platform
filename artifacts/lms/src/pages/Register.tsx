import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useRegister } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, ArrowRight, Loader2 } from "lucide-react";

const registerSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type RegisterForm = z.infer<typeof registerSchema>;

export default function Register() {
  const [, setLocation] = useLocation();
  const { login: setAuthContext } = useAuth();
  const [serverError, setServerError] = useState("");

  const { register: registerField, handleSubmit, formState: { errors } } = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema)
  });

  const { mutate: doRegister, isPending } = useRegister({
    mutation: {
      onSuccess: (data) => {
        setAuthContext(data.token, data.user);
        setLocation("/");
      },
      onError: (error: any) => {
        setServerError(error.message || "Registration failed. Please try again.");
      }
    }
  });

  const onSubmit = (data: RegisterForm) => {
    setServerError("");
    doRegister({ data });
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="w-full lg:w-1/2 flex flex-col justify-center px-8 sm:px-16 lg:px-24 bg-background relative z-10">
        <Link href="/" className="absolute top-8 left-8 sm:left-16 lg:left-24 flex items-center gap-2 group">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary transition-colors">
            <BookOpen className="w-4 h-4 text-primary group-hover:text-white" />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-foreground">LMS</span>
        </Link>

        <div className="w-full max-w-md mx-auto animate-fade-in">
          <h1 className="font-display text-4xl font-bold text-foreground mb-3 tracking-tight">Create an account</h1>
          <p className="text-muted-foreground mb-8 text-lg">Start your learning journey today.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl text-sm font-medium animate-fade-in">
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">Full Name</label>
              <input
                {...registerField("name")}
                type="text"
                className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                placeholder="Jane Doe"
              />
              {errors.name && <p className="text-sm text-destructive font-medium mt-1">{errors.name.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">Email</label>
              <input
                {...registerField("email")}
                type="email"
                className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-sm text-destructive font-medium mt-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">Password</label>
              <input
                {...registerField("password")}
                type="password"
                className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-sm text-destructive font-medium mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full mt-4 py-4 rounded-xl font-semibold text-lg bg-foreground text-background shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign Up <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>

          <p className="mt-8 text-center text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="text-primary font-semibold hover:underline decoration-2 underline-offset-4">
              Sign in
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block w-1/2 relative bg-primary overflow-hidden">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract background" 
          className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-60"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-primary via-primary/50 to-transparent" />
        
        <div className="absolute inset-0 flex items-center justify-center p-24 text-center z-10">
          <div className="max-w-lg backdrop-blur-md bg-black/10 p-12 rounded-3xl border border-white/10 shadow-2xl">
            <h2 className="font-display text-4xl font-bold text-white mb-4 leading-tight">Unlock Your Potential</h2>
            <p className="text-white/80 text-lg">Build skills that matter. Get instant access to expert-led curriculum and intelligent learning tools.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
