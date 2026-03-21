import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/context/AuthContext";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookOpen, ArrowRight, Loader2 } from "lucide-react";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login: setAuthContext } = useAuth();
  const [serverError, setServerError] = useState("");

  const { register, handleSubmit, formState: { errors } } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema)
  });

  const { mutate: login, isPending } = useLogin({
    mutation: {
      onSuccess: (data) => {
        setAuthContext(data.token, data.user);
        setLocation("/");
      },
      onError: (error: any) => {
        setServerError(error.message || "Invalid email or password");
      }
    }
  });

  const onSubmit = (data: LoginForm) => {
    setServerError("");
    login({ data });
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
          <h1 className="font-display text-4xl font-bold text-foreground mb-3 tracking-tight">Welcome back</h1>
          <p className="text-muted-foreground mb-8 text-lg">Enter your details to access your account.</p>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            {serverError && (
              <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-xl text-sm font-medium animate-fade-in">
                {serverError}
              </div>
            )}

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">Email</label>
              <input
                {...register("email")}
                type="email"
                className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                placeholder="you@example.com"
              />
              {errors.email && <p className="text-sm text-destructive font-medium mt-1">{errors.email.message}</p>}
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-semibold text-foreground">Password</label>
              <input
                {...register("password")}
                type="password"
                className="w-full px-4 py-3.5 rounded-xl bg-background border-2 border-border text-foreground placeholder:text-muted-foreground focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/10 transition-all duration-200"
                placeholder="••••••••"
              />
              {errors.password && <p className="text-sm text-destructive font-medium mt-1">{errors.password.message}</p>}
            </div>

            <button
              type="submit"
              disabled={isPending}
              className="w-full mt-4 py-4 rounded-xl font-semibold text-lg bg-primary text-primary-foreground shadow-lg shadow-primary/25 hover:shadow-xl hover:shadow-primary/30 hover:-translate-y-0.5 active:translate-y-0 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : <>Sign In <ArrowRight className="w-5 h-5" /></>}
            </button>
          </form>

          <p className="mt-8 text-center text-muted-foreground">
            Don't have an account?{" "}
            <Link href="/register" className="text-primary font-semibold hover:underline decoration-2 underline-offset-4">
              Create an account
            </Link>
          </p>
        </div>
      </div>

      {/* Right side - Image */}
      <div className="hidden lg:block w-1/2 relative bg-secondary overflow-hidden">
        <img 
          src={`${import.meta.env.BASE_URL}images/auth-bg.png`} 
          alt="Abstract background" 
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-br from-primary/30 to-background/20 backdrop-blur-[2px]" />
        
        <div className="absolute inset-0 flex items-center justify-center p-24 text-center z-10">
          <div className="max-w-lg backdrop-blur-md bg-white/10 p-12 rounded-3xl border border-white/20 shadow-2xl">
            <h2 className="font-display text-4xl font-bold text-white mb-4 leading-tight">Elevate Your Career</h2>
            <p className="text-white/80 text-lg">Join thousands of students accessing premium educational content guided by intelligent AI assistants.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
