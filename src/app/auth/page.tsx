"use client";

import React, { useState, useEffect, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { Shield, Mail, Lock, ArrowRight, Loader2, Play } from "lucide-react";

function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, assessment, loginWithEmail, registerWithEmail, loginWithGoogle } = useAuth();

  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  useEffect(() => {
    const mode = searchParams.get("mode");
    if (mode === "register") {
      setIsLogin(false);
    } else {
      setIsLogin(true);
    }
  }, [searchParams]);

  useEffect(() => {
    // Redirection routing
    if (user) {
      if (assessment) {
        router.push("/dashboard");
      } else {
        router.push("/assessment");
      }
    }
  }, [user, assessment, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!email || !password) {
      setError("Please fill out all credentials.");
      return;
    }

    if (!isLogin && password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setFormLoading(true);
    try {
      if (isLogin) {
        await loginWithEmail(email, password);
      } else {
        await registerWithEmail(email, password);
      }
    } catch (err: any) {
      setError(err.message || "Authentication failed. Try again.");
    } finally {
      setFormLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError("");
    setFormLoading(true);
    try {
      await loginWithGoogle();
    } catch (err: any) {
      setError(err.message || "Google Authentication failed.");
      setFormLoading(false);
    }
  };

  const handleSandboxLogin = async () => {
    setError("");
    setFormLoading(true);
    try {
      // Login with standard mock user credentials
      await loginWithEmail("demo@fitguardian.ai", "sandbox123");
    } catch (err: any) {
      setError("Failed to enter Sandbox Studio.");
      setFormLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen bg-obsidian text-white flex flex-col justify-center items-center px-6 py-12 overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-1/2 left-1/2 -z-10 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-indigo/10 blur-3xl" />
      <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-cyber-pink/5 blur-3xl" />

      {/* Brand logo at top */}
      <Link href="/" className="flex items-center gap-2.5 mb-8 group">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-cyber shadow-lg group-hover:scale-105 transition-transform duration-300">
          <Shield className="h-6 w-6 text-white" />
        </div>
        <span className="font-space text-2xl font-bold tracking-tight text-white">
          FITGUARDIAN <span className="text-electric-blue text-glow-blue">AI</span>
        </span>
      </Link>

      {/* Auth Card */}
      <div className="relative w-full max-w-md rounded-3xl border border-white/10 bg-zinc-950/80 p-8 shadow-2xl backdrop-blur-md">
        <div className="text-center flex flex-col gap-2 mb-6">
          <h2 className="font-space text-2xl font-bold tracking-wide">
            {isLogin ? "Welcome Back, Athlete" : "Begin Your Training"}
          </h2>
          <p className="text-sm text-zinc-400">
            {isLogin 
              ? "Access your custom plans and AI coaching dashboard." 
              : "Set up your bio analytics profile to unlock pose tracking."}
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-500/25 bg-red-950/40 p-4 text-sm text-red-400 mb-5 animate-shake">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-xs font-bold text-zinc-400 tracking-wider mb-2">EMAIL ADDRESS</label>
            <div className="relative">
              <Mail className="absolute left-4 top-3.5 h-5 w-5 text-zinc-500" />
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/3 py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-500 focus:border-electric-blue focus:bg-white/5 outline-none transition-all duration-300"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 tracking-wider mb-2">PASSWORD</label>
            <div className="relative">
              <Lock className="absolute left-4 top-3.5 h-5 w-5 text-zinc-500" />
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-white/10 bg-white/3 py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-500 focus:border-electric-blue focus:bg-white/5 outline-none transition-all duration-300"
              />
            </div>
          </div>

          {!isLogin && (
            <div>
              <label className="block text-xs font-bold text-zinc-400 tracking-wider mb-2">CONFIRM PASSWORD</label>
              <div className="relative">
                <Lock className="absolute left-4 top-3.5 h-5 w-5 text-zinc-500" />
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/10 bg-white/3 py-3 pl-12 pr-4 text-sm text-white placeholder-zinc-500 focus:border-electric-blue focus:bg-white/5 outline-none transition-all duration-300"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={formLoading}
            className="group w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-cyber py-3.5 text-sm font-bold text-obsidian shadow-md hover:scale-[1.01] active:scale-[0.99] disabled:opacity-50 transition-all cursor-pointer mt-2"
          >
            {formLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                {isLogin ? "Sign In" : "Register Profile"}
                <ArrowRight className="h-4.5 w-4.5 group-hover:translate-x-0.5 transition-transform" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex items-center justify-center my-6">
          <div className="w-full border-t border-white/5" />
          <span className="absolute bg-zinc-950 px-3 text-[10px] font-bold text-zinc-500 tracking-widest">OR</span>
        </div>

        {/* Alternative Sign Ins */}
        <div className="flex flex-col gap-3">
          <button
            onClick={handleGoogleSignIn}
            disabled={formLoading}
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/3 hover:bg-white/5 py-3.5 text-sm font-semibold text-zinc-200 transition-all cursor-pointer"
          >
            <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="currentColor">
              <path
                fill="#EA4335"
                d="M12.24 10.285V14.4h6.887c-.648 2.41-2.519 4.113-5.136 4.113-3.41 0-6.175-2.766-6.175-6.175s2.766-6.175 6.175-6.175c1.482 0 2.844.52 3.923 1.386l3.056-3.056C19.043 1.84 15.845 1 12.24 1 6.033 1 12.24s5.033 11.24 11.24 11.24c5.897 0 10.867-4.22 10.867-11.24 0-.768-.068-1.505-.19-2.215H12.24Z"
              />
            </svg>
            Continue with Google
          </button>

          <button
            onClick={handleSandboxLogin}
            disabled={formLoading}
            className="w-full flex items-center justify-center gap-3 rounded-xl border border-electric-blue/20 bg-electric-blue/5 hover:bg-electric-blue/10 py-3.5 text-sm font-semibold text-electric-blue text-glow-blue transition-all cursor-pointer"
          >
            <Play className="h-4 w-4 fill-electric-blue text-electric-blue" />
            Explore Sandbox Studio (Instant Guest)
          </button>
        </div>

        {/* Toggle between register and login */}
        <div className="text-center text-xs text-zinc-500 mt-6">
          {isLogin ? (
            <span>
              New to the training studio?{" "}
              <button 
                onClick={() => setIsLogin(false)} 
                className="text-electric-blue hover:underline font-medium cursor-pointer"
              >
                Register Here
              </button>
            </span>
          ) : (
            <span>
              Already have an active account?{" "}
              <button 
                onClick={() => setIsLogin(true)} 
                className="text-electric-blue hover:underline font-medium cursor-pointer"
              >
                Log In Here
              </button>
            </span>
          )}
        </div>
      </div>

      {/* Sandbox disclaimer */}
      <p className="text-[10px] text-zinc-600 mt-6 max-w-sm text-center font-light leading-relaxed">
        Sandbox Guest logs enable immediate physical visualizers. Firebase settings are fully operational and ready in `.env.example` templates for actual production deployments.
      </p>
    </div>
  );
}

export default function AuthPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-obsidian text-white flex flex-col justify-center items-center gap-3">
        <div className="h-10 w-10 rounded-full border-4 border-white/5 border-t-electric-blue animate-spin" />
        <span className="text-xs text-zinc-400 tracking-wider">Loading Auth Studio...</span>
      </div>
    }>
      <AuthForm />
    </Suspense>
  );
}
