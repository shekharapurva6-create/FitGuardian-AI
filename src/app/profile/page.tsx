"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Navbar } from "@/components/Navbar";
import { 
  User as UserIcon, 
  Sparkles, 
  Activity, 
  Weight, 
  Ruler, 
  Calendar,
  Save,
  Loader2,
  CheckCircle2,
  Sliders
} from "lucide-react";

export default function ProfilePage() {
  const router = useRouter();
  const { user, profile, assessment, updateProfile, updateAssessment } = useAuth();

  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Profile forms
  const [age, setAge] = useState("");
  const [gender, setGender] = useState("");
  const [height, setHeight] = useState("");
  const [weight, setWeight] = useState("");
  const [goal, setGoal] = useState("");
  const [experienceLevel, setExperienceLevel] = useState("");

  // Assessment forms
  const [pushupsCount, setPushupsCount] = useState("");
  const [squatsCount, setSquatsCount] = useState("");
  const [injuries, setInjuries] = useState("");
  const [activityLevel, setActivityLevel] = useState("");

  useEffect(() => {
    if (!user) {
      router.push("/auth");
      return;
    }

    if (profile) {
      setAge(profile.age?.toString() || "28");
      setGender(profile.gender || "Male");
      setHeight(profile.height?.toString() || "180");
      setWeight(profile.weight?.toString() || "78");
      setGoal(profile.goal || "General Fitness");
      setExperienceLevel(profile.experienceLevel || "Intermediate");
    }

    if (assessment) {
      setPushupsCount(assessment.pushupsCount?.toString() || "20");
      setSquatsCount(assessment.squatsCount?.toString() || "30");
      setInjuries(assessment.injuries || "None");
      setActivityLevel(assessment.activityLevel || "Moderately Active");
    }
  }, [user, profile, assessment, router]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccess(false);

    try {
      await updateProfile({
        age: parseInt(age) || 28,
        gender,
        height: parseInt(height) || 180,
        weight: parseInt(weight) || 78,
        goal,
        experienceLevel,
      });

      await updateAssessment({
        pushupsCount: parseInt(pushupsCount) || 20,
        squatsCount: parseInt(squatsCount) || 30,
        injuries: injuries || "None",
        activityLevel
      });

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      console.error("Failed to update profile statistics:", err);
    } finally {
      setLoading(false);
    }
  };

  // BMI Calculator
  const calcBMI = () => {
    const h = parseFloat(height) / 100;
    const w = parseFloat(weight);
    if (!h || !w) return "N/A";
    const bmi = w / (h * h);
    return bmi.toFixed(1);
  };

  const getBMICategory = (bmiStr: string) => {
    const bmi = parseFloat(bmiStr);
    if (isNaN(bmi)) return { label: "N/A", color: "text-zinc-400" };
    if (bmi < 18.5) return { label: "Underweight", color: "text-blue-400" };
    if (bmi < 25) return { label: "Normal Weight", color: "text-emerald-400" };
    if (bmi < 30) return { label: "Overweight", color: "text-amber-400" };
    return { label: "Obese", color: "text-red-400" };
  };

  const bmi = calcBMI();
  const bmiCat = getBMICategory(bmi);

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navbar />

      <main className="max-w-7xl mx-auto px-6 py-10 w-full flex-grow">
        <div className="flex items-center justify-between border-b border-white/5 pb-6 mb-8">
          <div>
            <h1 className="font-space text-3xl font-extrabold tracking-wide">Athlete Profile</h1>
            <p className="text-sm text-zinc-400">View and update your active biomechanical parameters and training goals.</p>
          </div>
        </div>

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left Column: BMI and quick metrics */}
          <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 flex flex-col gap-4 relative overflow-hidden">
              <div className="absolute top-0 right-0 h-40 w-40 rounded-full bg-electric-blue/5 blur-2xl" />
              
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-electric-blue">
                  <UserIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-bold text-sm tracking-wide">Biometric Index</h3>
                  <span className="text-[10px] text-zinc-500 font-semibold tracking-widest block">BMI SCORE</span>
                </div>
              </div>

              <div className="flex items-baseline gap-2 pt-2">
                <span className="font-space text-5xl font-black">{bmi}</span>
                <span className={`text-xs font-bold ${bmiCat.color}`}>{bmiCat.label}</span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed font-light mt-2 border-t border-white/5 pt-3">
                Your body mass index is calculated using your height and weight inputs. Accurate inputs ensure MediaPipe joint loads correctly scale.
              </p>
            </div>

            <div className="rounded-2xl border border-white/5 bg-zinc-950 p-6 flex flex-col gap-4">
              <h3 className="font-bold text-sm tracking-wide flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 text-electric-blue" />
                Training Focus
              </h3>
              
              <div className="rounded-xl bg-white/3 border border-white/5 p-4 flex flex-col gap-1">
                <span className="text-[9px] text-zinc-500 font-bold tracking-widest uppercase">ACTIVE GOAL</span>
                <span className="text-sm font-bold text-electric-blue text-glow-blue">{goal}</span>
              </div>

              <div className="rounded-xl bg-white/3 border border-white/5 p-4 flex flex-col gap-1">
                <span className="text-[9px] text-zinc-500 font-bold tracking-widest uppercase">EXPERIENCE COEFFICIENT</span>
                <span className="text-sm font-bold text-white">{experienceLevel}</span>
              </div>
            </div>
          </div>

          {/* Right Column: Profile Form */}
          <div className="lg:col-span-8">
            <div className="rounded-2xl border border-white/10 bg-zinc-950/80 p-8 shadow-2xl backdrop-blur-md">
              <h2 className="font-space text-xl font-bold tracking-wide mb-6">Modify Physical Statistics</h2>

              {success && (
                <div className="rounded-xl border border-emerald-500/25 bg-emerald-950/40 p-4 text-sm text-emerald-400 mb-6 flex items-center gap-2.5 animate-fadeIn">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400" />
                  Your biometrics profile was successfully updated!
                </div>
              )}

              <form onSubmit={handleSave} className="flex flex-col gap-6">
                {/* Physical Stats Grid */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" /> AGE (YEARS)
                    </label>
                    <input
                      type="number"
                      required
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
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all text-white"
                    >
                      <option value="Male" className="bg-zinc-900">Male</option>
                      <option value="Female" className="bg-zinc-900">Female</option>
                      <option value="Non-Binary" className="bg-zinc-900">Non-Binary</option>
                    </select>
                  </div>
                </div>

                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
                      <Ruler className="h-3.5 w-3.5" /> HEIGHT (CM)
                    </label>
                    <input
                      type="number"
                      required
                      value={height}
                      onChange={e => setHeight(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
                      <Weight className="h-3.5 w-3.5" /> WEIGHT (KG)
                    </label>
                    <input
                      type="number"
                      required
                      value={weight}
                      onChange={e => setWeight(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>
                </div>

                {/* Focus Stats Grid */}
                <div className="grid gap-6 sm:grid-cols-2 border-t border-white/5 pt-6 mt-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
                      <Sparkles className="h-3.5 w-3.5" /> TRAINING GOAL
                    </label>
                    <select
                      value={goal}
                      onChange={e => setGoal(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all text-white"
                    >
                      <option value="Weight Loss" className="bg-zinc-900">Weight Loss</option>
                      <option value="Muscle Gain" className="bg-zinc-900">Muscle Gain</option>
                      <option value="Athletic Performance" className="bg-zinc-900">Athletic Performance</option>
                      <option value="General Fitness" className="bg-zinc-900">General Fitness</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2 flex items-center gap-1.5">
                      <Activity className="h-3.5 w-3.5" /> EXPERIENCE LEVEL
                    </label>
                    <select
                      value={experienceLevel}
                      onChange={e => setExperienceLevel(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all text-white"
                    >
                      <option value="Beginner" className="bg-zinc-900">Beginner</option>
                      <option value="Intermediate" className="bg-zinc-900">Intermediate</option>
                      <option value="Advanced" className="bg-zinc-900">Advanced</option>
                    </select>
                  </div>
                </div>

                {/* Capacity Stats Grid */}
                <div className="grid gap-6 sm:grid-cols-2">
                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">MAX SQUATS (REP THRESHOLD)</label>
                    <input
                      type="number"
                      required
                      value={squatsCount}
                      onChange={e => setSquatsCount(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">MAX PUSHUPS (REP THRESHOLD)</label>
                    <input
                      type="number"
                      required
                      value={pushupsCount}
                      onChange={e => setPushupsCount(e.target.value)}
                      className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-zinc-400 tracking-wider mb-2">KNOWN INJURIES / ANATOMICAL STRAINS</label>
                  <textarea
                    rows={2}
                    value={injuries}
                    onChange={e => setInjuries(e.target.value)}
                    className="w-full rounded-xl border border-white/10 bg-white/3 py-3 px-4 text-sm outline-none focus:border-electric-blue focus:bg-white/5 transition-all resize-none text-white"
                  />
                </div>

                <div className="border-t border-white/5 pt-6 mt-4 flex items-center justify-end">
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex items-center gap-2 rounded-xl bg-gradient-cyber text-obsidian px-6 py-3.5 text-sm font-black shadow-lg shadow-electric-blue/10 hover:scale-[1.02] disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {loading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <>
                        Save Bio Parameters
                        <Save className="h-4.5 w-4.5" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
