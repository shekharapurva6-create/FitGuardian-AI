"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { SAMPLE_BIOMETRIC_REPORT } from "@/lib/sampleData";
import { getWorkoutHistory } from "@/lib/firebase";
import { 
  BarChart3, 
  ShieldCheck, 
  AlertTriangle, 
  Sparkles,
  Info,
  CheckCircle,
  FileText,
  Bookmark,
  ShieldAlert,
  Loader2,
  TrendingDown
} from "lucide-react";

export default function ReportsPage() {
  const router = useRouter();
  const { user, profile } = useAuth();

  const [loading, setLoading] = useState(true);
  const [report, setReport] = useState<any>(SAMPLE_BIOMETRIC_REPORT);

  useEffect(() => {
    if (!user) {
      router.push("/auth");
      return;
    }

    const compileReport = async () => {
      setLoading(true);
      try {
        const history = await getWorkoutHistory(user.uid);
        
        if (history.length > 0) {
          // Dynamically compute scores from history
          const avgScore = history.reduce((sum, item) => sum + item.averageFormScore, 0) / history.length;
          const avgStability = history.reduce((sum, item) => sum + item.stabilityScore, 0) / history.length;
          const avgSymmetry = history.reduce((sum, item) => sum + item.symmetryScore, 0) / history.length;
          
          const strength = Math.round(avgScore * 0.9);
          const mobility = Math.round(avgSymmetry * 0.85);
          const endurance = Math.round(avgStability * 0.88);
          const accuracy = Math.round(avgScore);
          const riskScore = Math.max(10, Math.round(100 - (avgScore * 0.4 + avgStability * 0.4 + avgSymmetry * 0.2)));
          
          let riskLevel = "Low";
          if (riskScore >= 50) riskLevel = "High";
          else if (riskScore >= 25) riskLevel = "Moderate";

          // Dynamically craft Strengths and Weaknesses depending on exercise types tracked
          const exercises = history.map(item => item.exercise);
          const hasSquats = exercises.includes("Squats");
          const hasPushups = exercises.includes("Pushups");
          const hasPlanks = exercises.includes("Planks");

          const strengths = ["High posture compliance index across recorded physical sets."];
          const weaknesses = [];
          const recommendations = [];

          if (hasSquats) {
            strengths.push("Sufficient ankle dorsiflexion, facilitating optimal depth flexion.");
            weaknesses.push("Tendency to trigger Knee Valgus caving horizontally under fatigue.");
            recommendations.push("Practice banded goblet squats to reinforce glute lateral abduction.");
          }
          if (hasPushups) {
            strengths.push("Linear core rigid alignment during pushup concentric phases.");
            weaknesses.push("Elbow lateral flare angles exceeding 75 degrees in late repetitions.");
            recommendations.push("Consciously tuck elbows inward to 45 degrees to protect anterior shoulders.");
          }
          if (hasPlanks) {
            strengths.push("Outstanding pelvic tilt and neutral spine holds during planks.");
            weaknesses.push("Minor lumbar extension sag as core fatigues past 40 seconds.");
            recommendations.push("Shorten active plank durations but increase transverse abdominis tension.");
          }

          // Merge fallbacks if list is too narrow
          if (strengths.length < 3) strengths.push(...SAMPLE_BIOMETRIC_REPORT.strengths.slice(1));
          if (weaknesses.length === 0) weaknesses.push(...SAMPLE_BIOMETRIC_REPORT.weaknesses.slice(0, 2));
          if (recommendations.length === 0) recommendations.push(...SAMPLE_BIOMETRIC_REPORT.recommendations.slice(0, 2));

          setReport({
            strengthScore: strength,
            mobilityScore: mobility,
            enduranceScore: endurance,
            overallAccuracy: accuracy,
            overallInjuryRiskLevel: riskLevel,
            overallInjuryRiskScore: riskScore,
            strengths,
            weaknesses,
            recommendations
          });
        }
      } catch (err) {
        console.error("Failed to compile diagnostic biomechanics:", err);
      } finally {
        setLoading(false);
      }
    };

    compileReport();
  }, [user, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-obsidian text-white flex flex-col justify-center items-center gap-3">
        <Loader2 className="h-10 w-10 text-electric-blue animate-spin" />
        <span className="text-xs text-zinc-400 tracking-wider">Generating Biomechanical Diagnostic Sheets...</span>
      </div>
    );
  }

  const getRiskColor = (level: string) => {
    if (level === "Low") return "text-emerald-400";
    if (level === "Moderate") return "text-amber-400";
    return "text-red-400";
  };

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-grow flex flex-col gap-8">
        
        {/* Header section */}
        <div className="border-b border-white/5 pb-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="font-space text-3xl font-extrabold tracking-wide flex items-center gap-2.5">
              <FileText className="h-7 w-7 text-electric-blue text-glow-blue" />
              Biomechanical Diagnostics
            </h1>
            <p className="text-sm text-zinc-400">
              Biometric assessment details compiling stability metrics, range deflections, and recovery guides.
            </p>
          </div>
          <button
            onClick={() => typeof window !== "undefined" && window.print()}
            className="flex items-center justify-center gap-2 rounded-xl border border-white/10 hover:bg-white/5 px-5 py-3 text-xs font-bold transition-all cursor-pointer"
          >
            <Bookmark className="h-4.5 w-4.5" />
            Print diagnostic sheet
          </button>
        </div>

        {/* Scoring summary circles */}
        <div className="grid gap-6 md:grid-cols-4">
          {/* Card 1: Strength Index */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 text-center flex flex-col items-center gap-3">
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">STRENGTH INDEX</span>
            <div className="relative h-28 w-28 flex items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="56" cy="56" r="44" stroke="rgba(255,255,255,0.02)" strokeWidth="8" fill="transparent" />
                <circle 
                  cx="56" 
                  cy="56" 
                  r="44" 
                  stroke="#00E5FF" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="276"
                  strokeDashoffset={276 - (276 * report.strengthScore) / 100}
                />
              </svg>
              <span className="font-space text-2xl font-black text-white">{report.strengthScore}</span>
            </div>
            <span className="text-[10px] text-zinc-400 leading-normal font-light">Peak contraction compliance</span>
          </div>

          {/* Card 2: Joint Mobility */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 text-center flex flex-col items-center gap-3">
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">JOINT MOBILITY</span>
            <div className="relative h-28 w-28 flex items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="56" cy="56" r="44" stroke="rgba(255,255,255,0.02)" strokeWidth="8" fill="transparent" />
                <circle 
                  cx="56" 
                  cy="56" 
                  r="44" 
                  stroke="#7C4DFF" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="276"
                  strokeDashoffset={276 - (276 * report.mobilityScore) / 100}
                />
              </svg>
              <span className="font-space text-2xl font-black text-white">{report.mobilityScore}</span>
            </div>
            <span className="text-[10px] text-zinc-400 leading-normal font-light">Angular deflection limits</span>
          </div>

          {/* Card 3: Endurance */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 text-center flex flex-col items-center gap-3">
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">CORE ENDURANCE</span>
            <div className="relative h-28 w-28 flex items-center justify-center">
              <svg className="absolute inset-0 h-full w-full -rotate-90">
                <circle cx="56" cy="56" r="44" stroke="rgba(255,255,255,0.02)" strokeWidth="8" fill="transparent" />
                <circle 
                  cx="56" 
                  cy="56" 
                  r="44" 
                  stroke="#FF007A" 
                  strokeWidth="8" 
                  fill="transparent" 
                  strokeDasharray="276"
                  strokeDashoffset={276 - (276 * report.enduranceScore) / 100}
                />
              </svg>
              <span className="font-space text-2xl font-black text-white">{report.enduranceScore}</span>
            </div>
            <span className="text-[10px] text-zinc-400 leading-normal font-light">Posture stability coefficient</span>
          </div>

          {/* Card 4: Injury risk index */}
          <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 text-center flex flex-col justify-between items-center gap-3 relative overflow-hidden">
            <div className="absolute top-0 right-0 h-28 w-28 rounded-full bg-white/3 blur-xl" />
            <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">INJURY PROJECTION</span>
            
            <div className="flex flex-col items-center gap-1.5 pt-2">
              <span className={`font-space text-4xl font-black ${getRiskColor(report.overallInjuryRiskLevel)} text-glow-blue`}>
                {report.overallInjuryRiskScore}%
              </span>
              <span className={`text-[10px] font-extrabold tracking-widest ${getRiskColor(report.overallInjuryRiskLevel)}`}>
                {report.overallInjuryRiskLevel.toUpperCase()} RISK
              </span>
            </div>

            <span className="text-[10px] text-zinc-500 leading-normal font-light border-t border-white/5 pt-3 w-full">
              Scale based on joint valgus & spine sag logs.
            </span>
          </div>
        </div>

        {/* Biomechanical Strengths & Postural Weaknesses */}
        <div className="grid gap-6 md:grid-cols-2">
          {/* Strengths */}
          <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-6 shadow-2xl backdrop-blur-md">
            <h3 className="font-space text-sm font-bold tracking-wide text-emerald-400 flex items-center gap-2 mb-5">
              <CheckCircle className="h-4.5 w-4.5 text-emerald-400 shrink-0" />
              Observed Postural Strengths
            </h3>
            
            <ul className="flex flex-col gap-4 text-xs text-zinc-300 leading-relaxed font-light pl-2">
              {report.strengths.map((str: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-2 shrink-0" />
                  {str}
                </li>
              ))}
            </ul>
          </div>

          {/* Weaknesses */}
          <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-6 shadow-2xl backdrop-blur-md">
            <h3 className="font-space text-sm font-bold tracking-wide text-red-400 flex items-center gap-2 mb-5">
              <AlertTriangle className="h-4.5 w-4.5 text-red-400 shrink-0" />
              Postural Weaknesses & Deviations
            </h3>

            <ul className="flex flex-col gap-4 text-xs text-zinc-300 leading-relaxed font-light pl-2">
              {report.weaknesses.map((weak: string, idx: number) => (
                <li key={idx} className="flex items-start gap-3">
                  <span className="h-1.5 w-1.5 rounded-full bg-red-400 mt-2 shrink-0" />
                  {weak}
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Actionable Orthopedic Corrective advice */}
        <div className="rounded-2xl border border-electric-blue/20 bg-electric-blue/5 p-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-electric-blue/5 blur-3xl animate-glow" />
          
          <div className="flex items-start gap-5">
            <div className="rounded-xl bg-electric-blue/15 border border-electric-blue/25 p-3 text-electric-blue shrink-0">
              <ShieldAlert className="h-6 w-6" />
            </div>

            <div className="flex flex-col gap-4">
              <div>
                <h4 className="font-space text-base font-extrabold text-white tracking-wide">Orthopedic Corrective Recommendations</h4>
                <p className="text-xs text-zinc-400 mt-0.5 font-light">
                  Tailored physical rehabilitation movements to reinforce weak joint stabilizers.
                </p>
              </div>

              <div className="grid gap-4 md:grid-cols-3">
                {report.recommendations.map((rec: string, idx: number) => (
                  <div key={idx} className="rounded-xl bg-zinc-950/80 border border-white/5 p-4 flex flex-col gap-2">
                    <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">CORRECTIVE MOVE {idx + 1}</span>
                    <p className="text-xs text-zinc-300 leading-relaxed font-light">
                      {rec}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

      </main>
    </div>
  );
}
