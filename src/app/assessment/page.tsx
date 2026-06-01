"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { 
  User, 
  Sparkles, 
  Activity, 
  ChevronRight, 
  ChevronLeft, 
  Info,
  ShieldAlert,
  Save,
  Loader2
} from "lucide-react";

export default function AssessmentPage() {
  const router = useRouter();
  const { user, profile, updateProfile, updateAssessment } = useAuth();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form Fields
  const [age, setAge] = useState("28");
  const [gender, setGender] = useState("Male");
  const [height, setHeight] = useState("180");
  const [weight, setWeight] = useState("78");
  const [goal, setGoal] = useState("General Fitness");

  const [activityLevel, setActivityLevel] = useState("Moderately Active");
  const [injuries, setInjuries] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("Intermediate");
  const [pushupsCount, setPushupsCount] = useState("20");
  const [squatsCount, setSquatsCount] = useState("30");

  useEffect(() => {
    // Protected Route
    if (!user && !loading) {
      router.push("/auth");
    }
  }, [user, router]);

  const handleNext = () => {
    setStep(prev => Math.min(prev + 1, 5));
  };

  const handleBack = () => {
    setStep(prev => Math.max(prev - 1, 1));
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      // Save Profile Data
      await updateProfile({
        age: parseInt(age) || 28,
        gender,
        height: parseInt(height) || 180,
        weight: parseInt(weight) || 75,
        goal,
        experienceLevel,
        updatedAt: new Date().toISOString()
      });

      // Save Assessment Data
      await updateAssessment({
        activityLevel,
        injuries: injuries || "None",
        experienceLevel,
        pushupsCount: parseInt(pushupsCount) || 15,
        squatsCount: parseInt(squatsCount) || 25,
        date: new Date().toISOString()
      });

      // Forward to dashboard
      router.push("/dashboard");
    } catch (err) {
      console.error("Failed to save onboarding answers:", err);
    } finally {
      setLoading(false);
    }
  };

  const stepProgress = (step / 5) * 100;

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navbar />

      <main className="flex-grow flex items-center justify-center py-12 px-6 relative">
        <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 rounded-full bg-electric-indigo/5 blur-3xl" />
        <div className="absolute bottom-10 right-10 -z-10 h-72 w-72 rounded-full bg-electric-blue/5 blur-3xl" />

        <div className="w-full max-w-xl rounded-3xl border border-white/10 bg-zinc-950/80 p-8 shadow-2xl backdrop-blur-md">
          {/* Progress Tracker */}
          <div className="mb-8">
            <div className="flex justify-between items-center text-xs font-bold text-zinc-500 tracking-widest mb-2.5">
              <span>PHYSICAL BIO-CALIBRATION</span>
              <span>STEP {step} OF 5</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div 
                className="h-full bg-gradient-cyber transition-all duration-500 ease-out" 
                style={{ width: `${stepProgress}%` }}
              />
            </div>
          </div>

          {/* Steps Content */}
          <div className="min-h-[280px]">
            {/* Step 1: Base Physical Stats */}
            {step === 1 && (
              <div className="flex flex-col gap-5 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-electric-blue/10 p-2 text-electric-blue">
                    <User className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-space text-lg font-bold">Physical Attributes</h3>
                    <p className="text-xs text-zinc-400">Specify your biometric measurements for accurate joint load estimates.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">AGE (YEARS)</label>
                    <input
                      type="number"
                      value={age}
                      onChange={e => setAge(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">GENDER</label>
                    <select
                      value={gender}
                      onChange={e => setGender(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    >
                      <option value="Male" className="bg-zinc-900 text-white">Male</option>
                      <option value="Female" className="bg-zinc-900 text-white">Female</option>
                      <option value="Non-Binary" className="bg-zinc-900 text-white">Non-Binary</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">HEIGHT (CM)</label>
                    <input
                      type="number"
                      value={height}
                      onChange={e => setHeight(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">WEIGHT (KG)</label>
                    <input
                      type="number"
                      value={weight}
                      onChange={e => setWeight(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Primary Goal */}
            {step === 2 && (
              <div className="flex flex-col gap-5 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-electric-blue/10 p-2 text-electric-blue">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-space text-lg font-bold">Select Training Focus</h3>
                    <p className="text-xs text-zinc-400">Choose the baseline objective for the Gemini AI Workout Builder.</p>
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  {[
                    { name: "Weight Loss", desc: "Burn calories, elevate metabolic output, and preserve lean tissue." },
                    { name: "Muscle Gain", desc: "Build skeletal hypertrophy, isolate key movement clusters, and drive strength." },
                    { name: "Athletic Performance", desc: "Improve kinetic explosion, stability coefficients, and joint mobility." },
                    { name: "General Fitness", desc: "Maintain overall cardiac conditioning, range of motion, and posture." }
                  ].map(g => (
                    <button
                      key={g.name}
                      onClick={() => setGoal(g.name)}
                      className={`text-left rounded-2xl border p-4 transition-all duration-300 ${
                        goal === g.name
                          ? "border-electric-blue bg-electric-blue/5"
                          : "border-white/5 bg-white/2 hover:bg-white/4 hover:border-white/10"
                      }`}
                    >
                      <h4 className="font-bold text-sm text-white tracking-wide">{g.name}</h4>
                      <p className="text-xs text-zinc-400 mt-1">{g.desc}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Step 3: Experience & Conditioning */}
            {step === 3 && (
              <div className="flex flex-col gap-5 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-electric-blue/10 p-2 text-electric-blue">
                    <Activity className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-space text-lg font-bold">Experience & Activity</h3>
                    <p className="text-xs text-zinc-400">Calibrates standard velocity speeds and repetition targets.</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">FITNESS EXPERIENCE</label>
                    <div className="grid grid-cols-3 gap-2">
                      {["Beginner", "Intermediate", "Advanced"].map(exp => (
                        <button
                          key={exp}
                          onClick={() => setExperienceLevel(exp)}
                          className={`rounded-xl border py-3 text-xs font-bold transition-all ${
                            experienceLevel === exp
                              ? "border-electric-blue bg-electric-blue/5 text-white"
                              : "border-white/5 bg-white/2 text-zinc-400 hover:bg-white/4"
                          }`}
                        >
                          {exp}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">WEEKLY ACTIVITY FREQUENCY</label>
                    <select
                      value={activityLevel}
                      onChange={e => setActivityLevel(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    >
                      <option value="Sedentary (Minimal activity)" className="bg-zinc-900 text-white">Sedentary (Minimal activity)</option>
                      <option value="Lightly Active (1-2 days/week)" className="bg-zinc-900 text-white">Lightly Active (1-2 days/week)</option>
                      <option value="Moderately Active (3-4 days/week)" className="bg-zinc-900 text-white">Moderately Active (3-4 days/week)</option>
                      <option value="Highly Active (5+ days/week)" className="bg-zinc-900 text-white">Highly Active (5+ days/week)</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Constraints & Performance Thresholds */}
            {step === 4 && (
              <div className="flex flex-col gap-5 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-electric-blue/10 p-2 text-electric-blue">
                    <ShieldAlert className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-space text-lg font-bold">Physical Constraints & Thresholds</h3>
                    <p className="text-xs text-zinc-400">Required variables to feed safety alerts and prevent excessive loading.</p>
                  </div>
                </div>

                <div className="flex flex-col gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2 flex items-center gap-2">
                      PRIOR INJURIES OR DISCOMFORT
                      <span className="text-[9px] text-zinc-500 font-light">(leave blank if none)</span>
                    </label>
                    <textarea
                      placeholder="e.g. slight lower back tightness under heavy load, left shoulder impingement"
                      value={injuries}
                      onChange={e => setInjuries(e.target.value)}
                      rows={2}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm placeholder-zinc-600 outline-none focus:border-electric-blue focus:bg-white/5 transition-all resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">MAX SQUATS (BODYWEIGHT)</label>
                      <input
                        type="number"
                        value={squatsCount}
                        onChange={e => setSquatsCount(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                      />
                    </div>
                    <div>
                      <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">MAX PUSHUPS</label>
                      <input
                        type="number"
                        value={pushupsCount}
                        onChange={e => setPushupsCount(e.target.value)}
                        className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Review & Save */}
            {step === 5 && (
              <div className="flex flex-col gap-5 animate-fadeIn">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-electric-blue/10 p-2 text-electric-blue">
                    <Info className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-space text-lg font-bold">Review Calibration</h3>
                    <p className="text-xs text-zinc-400">Confirm physical thresholds to complete biometric setup.</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-white/5 bg-white/2 p-4 text-xs flex flex-col gap-3 text-zinc-300">
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Physical Metrics:</span>
                    <span className="font-bold text-white">{age}yo, {gender}, {height}cm, {weight}kg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Training Goal:</span>
                    <span className="font-bold text-white text-electric-blue text-glow-blue">{goal}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Experience Index:</span>
                    <span className="font-bold text-white">{experienceLevel} / {activityLevel.split(" ")[0]}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-zinc-500">Max Capacities:</span>
                    <span className="font-bold text-white">{squatsCount} Squats | {pushupsCount} Pushups</span>
                  </div>
                  {injuries && (
                    <div className="border-t border-white/5 pt-2 mt-1">
                      <span className="text-zinc-500 block mb-1">Stated Constraints:</span>
                      <span className="text-red-400 italic leading-relaxed">{injuries}</span>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Wizard Navigation */}
          <div className="flex items-center justify-between gap-4 mt-8 pt-6 border-t border-white/5">
            {step > 1 ? (
              <button
                onClick={handleBack}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl border border-white/10 hover:bg-white/5 px-5 py-3 text-sm font-semibold transition-all cursor-pointer"
              >
                <ChevronLeft className="h-4.5 w-4.5" />
                Back
              </button>
            ) : (
              <div />
            )}

            {step < 5 ? (
              <button
                onClick={handleNext}
                className="flex items-center gap-2 rounded-xl bg-white text-obsidian px-6 py-3 text-sm font-bold shadow-md hover:bg-zinc-100 transition-all ml-auto cursor-pointer"
              >
                Continue
                <ChevronRight className="h-4.5 w-4.5" />
              </button>
            ) : (
              <button
                onClick={handleSave}
                disabled={loading}
                className="flex items-center gap-2 rounded-xl bg-gradient-cyber text-obsidian px-6 py-3.5 text-sm font-black shadow-lg shadow-electric-blue/10 hover:scale-[1.02] disabled:opacity-50 transition-all ml-auto cursor-pointer"
              >
                {loading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <>
                    Save & Enter Dashboard
                    <Save className="h-4.5 w-4.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
