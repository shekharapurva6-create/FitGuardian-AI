"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { getWorkoutHistory, addWorkoutSession } from "@/lib/firebase";
import { SAMPLE_WORKOUT_HISTORY } from "@/lib/sampleData";
import { PerformanceCharts } from "@/components/PerformanceCharts";
import { 
  Sparkles, 
  Camera, 
  BookOpen, 
  BarChart3, 
  User, 
  Activity, 
  Dumbbell, 
  TrendingUp, 
  ShieldAlert,
  Loader2,
  Calendar,
  ChevronRight
} from "lucide-react";
import Link from "next/link";

export default function DashboardPage() {
  const router = useRouter();
  const { user, profile, assessment, loading } = useAuth();

  const [history, setHistory] = useState<any[]>([]);
  const [fetchingHistory, setFetchingHistory] = useState(true);

  useEffect(() => {
    if (!user && !loading) {
      router.push("/auth");
      return;
    }

    const fetchHistory = async () => {
      if (!user) return;
      setFetchingHistory(true);

      try {
        const data = await getWorkoutHistory(user.uid);
        
        // If user is brand new with zero history, seed their local storage with sample workouts
        // to make the dashboard look instantly wowing and filled with high-fidelity stats!
        if (data.length === 0) {
          console.log("New Sandbox user. Seeding historical metrics to optimize visuals.");
          const seededData = SAMPLE_WORKOUT_HISTORY.map(item => ({
            ...item,
            userId: user.uid
          }));
          
          // Seed each item individually in Firestore/Mock
          for (const sess of seededData) {
            await addWorkoutSession(sess);
          }
          setHistory(seededData);
        } else {
          setHistory(data);
        }
      } catch (err) {
        console.error("Failed to query workout sessions:", err);
      } finally {
        setFetchingHistory(false);
      }
    };

    if (user) {
      fetchHistory();
    }
  }, [user, loading, router]);

  if (loading || fetchingHistory) {
    return (
      <div className="min-h-screen bg-obsidian text-white flex flex-col justify-center items-center gap-3">
        <Loader2 className="h-10 w-10 text-electric-blue animate-spin" />
        <span className="text-xs text-zinc-400 tracking-wider">Synchronizing Biometric Dashboard...</span>
      </div>
    );
  }

  // Calculate high level KPIs
  const totalSets = history.length;
  
  // Total reps across pushups, squats, lunges
  const totalReps = history.reduce((sum, item) => {
    if (item.exercise === "Planks") return sum; // planks have hold durations, not reps
    return sum + (item.reps || 0);
  }, 0);

  // Mean Form Score
  const avgFormScore = history.length > 0
    ? Math.round(history.reduce((sum, item) => sum + (item.averageFormScore || 0), 0) / history.length)
    : 90;

  // Mean Injury Risk Score (calculated as weighted stability/symmetry deviations)
  const avgInjuryRisk = history.length > 0
    ? Math.round(history.reduce((sum, item) => sum + (item.injuryRiskScore || 0), 0) / history.length)
    : 15;

  const getRiskLevel = (score: number) => {
    if (score < 25) return { label: "LOW RISK", color: "text-emerald-400", border: "border-emerald-500/20 bg-emerald-950/20" };
    if (score < 50) return { label: "MODERATE RISK", color: "text-amber-400", border: "border-amber-500/20 bg-amber-950/20" };
    return { label: "HIGH RISK", color: "text-red-400", border: "border-red-500/20 bg-red-950/20" };
  };

  const riskInfo = getRiskLevel(avgInjuryRisk);

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-grow flex flex-col gap-8">
        
        {/* User Greeting Block */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-white/5 pb-6 gap-4">
          <div>
            <h1 className="font-space text-3xl font-extrabold tracking-wide">
              Hello, {profile?.gender === "Male" ? "Champ" : profile?.gender === "Female" ? "Athena" : "Athlete"}
            </h1>
            <p className="text-sm text-zinc-400">
              Training focus: <span className="text-electric-blue text-glow-blue font-bold">{profile?.goal || "General Fitness"}</span>. Complete active camera sets to calibrate form.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/coach"
              className="flex items-center gap-2 rounded-xl bg-gradient-cyber text-obsidian px-5 py-3 text-sm font-black shadow-lg hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            >
              <Camera className="h-4.5 w-4.5" />
              Open Camera Studio
            </Link>
          </div>
        </div>

        {/* KPI Dashboard Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Card 1: Total Sets */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-5 flex flex-col gap-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-white/3 blur-xl" />
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">COMPLETED SETS</span>
            <span className="font-space text-4xl font-black text-white mt-1">{totalSets}</span>
            <span className="text-[10px] text-zinc-500 mt-1 block">Historic logs recorded</span>
          </div>

          {/* Card 2: Total Reps */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-5 flex flex-col gap-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-white/3 blur-xl" />
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">TOTAL REPETITIONS</span>
            <span className="font-space text-4xl font-black text-white mt-1">{totalReps}</span>
            <span className="text-[10px] text-zinc-500 mt-1 block">Active kinetic load</span>
          </div>

          {/* Card 3: Avg Form Accuracy */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-5 flex flex-col gap-2 relative overflow-hidden">
            <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-white/3 blur-xl" />
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">FORM ACCURACY</span>
            <span className="font-space text-4xl font-black text-emerald-400 mt-1">{avgFormScore}%</span>
            <span className="text-[10px] text-zinc-500 mt-1 block">Biomechanical compliance</span>
          </div>

          {/* Card 4: Injury risk index */}
          <div className={`rounded-2xl border ${riskInfo.border} p-5 flex flex-col gap-2 relative overflow-hidden`}>
            <div className="absolute top-0 right-0 h-24 w-24 rounded-full bg-white/3 blur-xl" />
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">INJURY THRESHOLD</span>
            <span className={`font-space text-4xl font-black mt-1 ${riskInfo.color}`}>{avgInjuryRisk}%</span>
            <span className={`text-[10px] font-bold ${riskInfo.color} mt-1 block uppercase`}>{riskInfo.label}</span>
          </div>
        </div>

        {/* Charts cockpit visualization */}
        <PerformanceCharts history={history} />

        {/* Workout History table & Action lists */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Action sidebar links */}
          <div className="lg:col-span-1 flex flex-col gap-4">
            <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 flex flex-col gap-4">
              <h3 className="font-space text-sm font-bold tracking-wide">Quick Controls</h3>
              
              <Link
                href="/workout"
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/2 hover:bg-white/4 p-4 text-xs text-zinc-300 font-medium transition-all group"
              >
                <div className="flex items-center gap-3">
                  <BookOpen className="h-4.5 w-4.5 text-electric-blue" />
                  <span>Personalized AI Workouts</span>
                </div>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/reports"
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/2 hover:bg-white/4 p-4 text-xs text-zinc-300 font-medium transition-all group"
              >
                <div className="flex items-center gap-3">
                  <BarChart3 className="h-4.5 w-4.5 text-electric-blue" />
                  <span>Symmetry & Joint Reports</span>
                </div>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <Link
                href="/profile"
                className="flex items-center justify-between rounded-xl border border-white/5 bg-white/2 hover:bg-white/4 p-4 text-xs text-zinc-300 font-medium transition-all group"
              >
                <div className="flex items-center gap-3">
                  <User className="h-4.5 w-4.5 text-electric-blue" />
                  <span>Update Physical Stats</span>
                </div>
                <ChevronRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </div>

          {/* History log list table */}
          <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-zinc-950/80 p-6 shadow-2xl backdrop-blur-md">
            <h3 className="font-space text-sm font-bold tracking-wide mb-5">Biomechanical Training Log</h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-white/5 text-zinc-500 font-bold">
                    <th className="pb-3.5 pl-2">EXERCISE</th>
                    <th className="pb-3.5">DATE</th>
                    <th className="pb-3.5 text-center">REPS / TIME</th>
                    <th className="pb-3.5 text-center">ACCURACY</th>
                    <th className="pb-3.5 text-right pr-2">RISK SCORE</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-zinc-300">
                  {history.slice(0, 6).map((item, idx) => (
                    <tr key={idx} className="hover:bg-white/2 transition-colors">
                      <td className="py-4 pl-2 font-bold text-white flex items-center gap-2">
                        <Dumbbell className="h-3.5 w-3.5 text-electric-blue" />
                        {item.exercise}
                      </td>
                      <td className="py-4 text-zinc-500">
                        {new Date(item.date).toLocaleDateString(undefined, {
                          month: "short",
                          day: "numeric"
                        })}
                      </td>
                      <td className="py-4 text-center font-semibold">
                        {item.exercise === "Planks" ? `${item.durationSeconds || item.reps || 60}s` : item.reps}
                      </td>
                      <td className={`py-4 text-center font-bold ${
                        item.averageFormScore > 85 ? "text-emerald-400" : "text-amber-400"
                      }`}>
                        {item.averageFormScore}%
                      </td>
                      <td className={`py-4 text-right pr-2 font-bold ${
                        item.injuryRiskScore < 20 ? "text-emerald-400" : item.injuryRiskScore < 45 ? "text-amber-400" : "text-red-400"
                      }`}>
                        {item.injuryRiskScore}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
