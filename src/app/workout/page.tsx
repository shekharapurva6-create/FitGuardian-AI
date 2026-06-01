"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { 
  Sparkles, 
  Loader2, 
  Calendar, 
  Dumbbell, 
  RefreshCw, 
  HeartHandshake,
  Clock,
  Compass,
  Zap
} from "lucide-react";

export default function WorkoutPage() {
  const router = useRouter();
  const { user, profile, assessment } = useAuth();

  const [loading, setLoading] = useState(false);
  const [workoutPlan, setWorkoutPlan] = useState<any>(null);
  const [activeDay, setActiveDay] = useState(0);

  // Check local storage for existing saved plan
  useEffect(() => {
    if (!user) {
      router.push("/auth");
      return;
    }

    if (typeof window !== "undefined") {
      const savedPlan = localStorage.getItem(`fitguardian_workout_${user.uid}`);
      if (savedPlan) {
        setWorkoutPlan(JSON.parse(savedPlan));
      }
    }
  }, [user, router]);

  const generatePlan = async () => {
    if (!user) return;
    setLoading(true);

    try {
      const response = await fetch("/api/gemini", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          profile,
          assessment
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to contact workout routing proxy.");
      }

      const data = await response.json();
      const plan = data.workoutPlan;

      setWorkoutPlan(plan);
      localStorage.setItem(`fitguardian_workout_${user.uid}`, JSON.stringify(plan));
      setActiveDay(0);
    } catch (err) {
      console.error("AI generator trigger failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-grow flex flex-col">
        {/* Header Title */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-6 mb-8 gap-4">
          <div>
            <h1 className="font-space text-3xl font-extrabold tracking-wide flex items-center gap-2.5">
              <Sparkles className="h-7 w-7 text-electric-blue text-glow-blue" />
              AI Workout Builder
            </h1>
            <p className="text-sm text-zinc-400">
              Generates medical-grade corrective fitness programs using Google Gemini, tailored specifically to your constraints.
            </p>
          </div>

          <button
            onClick={generatePlan}
            disabled={loading}
            className="flex items-center justify-center gap-2 rounded-xl bg-gradient-cyber text-obsidian px-6 py-3.5 text-sm font-black shadow-lg shadow-electric-blue/10 hover:scale-[1.02] disabled:opacity-50 transition-all cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="h-4.5 w-4.5 animate-spin" />
                Synthesizing Biomechanics...
              </>
            ) : (
              <>
                <RefreshCw className="h-4.5 w-4.5" />
                {workoutPlan ? "Regenerate Program" : "Generate Custom Workout Plan"}
              </>
            )}
          </button>
        </div>

        {/* Loading State Spinner */}
        {loading && (
          <div className="flex-grow flex flex-col items-center justify-center py-20 gap-4">
            <div className="relative">
              <div className="h-16 w-16 rounded-full border-4 border-white/5 border-t-electric-blue animate-spin" />
              <Dumbbell className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-electric-blue animate-pulse" />
            </div>
            <div className="text-center flex flex-col gap-1 max-w-sm mt-2">
              <h3 className="font-space text-base font-bold">Assembling Medical Parameters</h3>
              <p className="text-xs text-zinc-400 font-light leading-relaxed">
                Gemini is cross-referencing your physical targets with active injury logs: "{assessment?.injuries || "None"}" and repetition limits.
              </p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!workoutPlan && !loading && (
          <div className="flex-grow flex flex-col items-center justify-center py-20 text-center gap-4 max-w-md mx-auto">
            <div className="h-14 w-14 rounded-2xl bg-white/3 border border-white/10 flex items-center justify-center text-zinc-400">
              <Compass className="h-7 w-7" />
            </div>
            <div>
              <h3 className="font-space text-lg font-bold">No Active Program Found</h3>
              <p className="text-sm text-zinc-400 mt-1.5 leading-relaxed font-light">
                Initialize the Gemini pipeline by clicking the button above. We will calculate sets, eccentric tempos, and recovery targets mapped directly to your bio statistics.
              </p>
            </div>
            <button
              onClick={generatePlan}
              className="flex items-center gap-2 rounded-xl bg-white text-obsidian px-6 py-3 font-bold shadow-md hover:bg-zinc-100 hover:scale-[1.01] transition-all cursor-pointer mt-2"
            >
              <Zap className="h-4.5 w-4.5 text-glow-blue shrink-0 fill-obsidian text-obsidian" />
              Initialize AI Program
            </button>
          </div>
        )}

        {/* Plan Display Cards */}
        {workoutPlan && !loading && (
          <div className="grid gap-8 lg:grid-cols-12 flex-grow items-start">
            {/* Left side: Days selector and Weekly Focus */}
            <div className="lg:col-span-4 flex flex-col gap-6">
              {/* Weekly Focus Card */}
              <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 flex flex-col gap-3 relative overflow-hidden">
                <div className="absolute top-0 right-0 h-32 w-32 rounded-full bg-electric-indigo/5 blur-2xl" />
                <span className="text-[9px] text-zinc-500 font-black tracking-widest block uppercase">WEEKLY TRAINING THEME</span>
                <h3 className="font-space text-lg font-extrabold text-white tracking-wide">
                  {workoutPlan.weeklyFocus}
                </h3>
              </div>

              {/* Day selection tabs */}
              <div className="rounded-2xl border border-white/5 bg-zinc-950 p-4 flex flex-col gap-2">
                <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase px-2 mb-2">ROUTINE DAYS</span>
                {workoutPlan.days?.map((d: any, idx: number) => (
                  <button
                    key={idx}
                    onClick={() => setActiveDay(idx)}
                    className={`text-left w-full flex items-center justify-between rounded-xl px-4 py-3.5 transition-all cursor-pointer ${
                      activeDay === idx
                        ? "bg-white/5 text-electric-blue border-l-4 border-electric-blue"
                        : "text-zinc-400 hover:text-white hover:bg-white/2"
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4.5 w-4.5" />
                      <span className="text-sm font-bold tracking-wide">{d.day}</span>
                    </div>
                    <span className="text-[10px] text-zinc-500 bg-white/3 border border-white/5 px-2.5 py-0.5 rounded-full font-medium">
                      {d.exercises?.length} Moves
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Right side: Detailed exercises inside the selected day */}
            <div className="lg:col-span-8 flex flex-col gap-6">
              <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-8 shadow-2xl backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-6">
                  <div>
                    <span className="text-[9px] text-zinc-500 font-black tracking-widest uppercase">ACTIVE TRAINING FLOW</span>
                    <h2 className="font-space text-xl font-bold tracking-wide">
                      {workoutPlan.days?.[activeDay]?.focus || "Session Exercises"}
                    </h2>
                  </div>
                  <div className="rounded-lg bg-electric-blue/5 border border-electric-blue/20 text-electric-blue text-glow-blue text-xs font-bold px-3 py-1">
                    {workoutPlan.days?.[activeDay]?.day}
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  {workoutPlan.days?.[activeDay]?.exercises?.map((ex: any, idx: number) => (
                    <div 
                      key={idx}
                      className="rounded-2xl border border-white/5 bg-white/2 p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:border-white/10 hover:bg-white/4 transition-all"
                    >
                      <div className="flex items-center gap-4">
                        <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-electric-blue shrink-0">
                          <Dumbbell className="h-5 w-5" />
                        </div>
                        <div>
                          <h4 className="font-bold text-sm text-white tracking-wide">{ex.name}</h4>
                          <span className="text-xs text-zinc-500 font-light">Target set load</span>
                        </div>
                      </div>

                      {/* Biometric variables for exercise */}
                      <div className="grid grid-cols-3 gap-6 text-center border-t border-white/5 pt-3 md:border-t-0 md:pt-0 shrink-0">
                        <div>
                          <span className="text-[9px] text-zinc-500 block tracking-wider font-bold">SETS</span>
                          <span className="text-sm font-bold text-white">{ex.sets}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-500 block tracking-wider font-bold">REPS</span>
                          <span className="text-sm font-bold text-white">{ex.reps}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-zinc-500 block tracking-wider font-bold">REST</span>
                          <span className="text-sm font-bold text-white flex items-center justify-center gap-1">
                            <Clock className="h-3.5 w-3.5 text-zinc-400" />
                            {ex.restSeconds}s
                          </span>
                        </div>
                      </div>

                      {ex.tempo && ex.tempo !== "N/A" && (
                        <div className="md:ml-4 bg-white/5 border border-white/10 px-3 py-1.5 rounded-xl text-center md:text-left shrink-0">
                          <span className="text-[9px] text-zinc-500 block tracking-wider font-bold">ECCENTRIC TEMPO</span>
                          <span className="text-xs font-semibold text-glow-blue text-electric-blue tracking-widest">{ex.tempo}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Injury Prevention / Progression tips banner */}
              {workoutPlan.progressionTips && (
                <div className="rounded-2xl border border-amber-500/25 bg-amber-950/40 p-6 flex gap-4">
                  <div className="rounded-xl bg-amber-500/10 border border-amber-500/20 p-2 text-amber-400 h-10 w-10 flex items-center justify-center shrink-0">
                    <HeartHandshake className="h-5 w-5" />
                  </div>
                  <div>
                    <h4 className="font-space text-sm font-bold text-amber-400 tracking-wide mb-1">Orthopedic Safety Guidelines</h4>
                    <p className="text-xs text-zinc-300 leading-relaxed font-light">
                      {workoutPlan.progressionTips}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
