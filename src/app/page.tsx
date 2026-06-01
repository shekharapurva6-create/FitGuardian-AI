"use client";

import React from "react";
import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { 
  Camera, 
  Volume2, 
  TrendingUp, 
  Sparkles, 
  ArrowRight, 
  Play, 
  Check, 
  ShieldCheck, 
  Activity, 
  Heart,
  ChevronRight
} from "lucide-react";
import { motion } from "framer-motion";

export default function LandingPage() {
  const { user } = useAuth();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.15 }
    }
  };

  const itemVariants = {
    hidden: { y: 30, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: { duration: 0.6, ease: "easeOut" }
    }
  };

  const features = [
    {
      icon: Camera,
      title: "Webcam Biometrics",
      description: "No sensors or wearables. FitGuardian tracks 33 skeletal points in real time using your device camera."
    },
    {
      icon: Volume2,
      title: "Real-Time AI Voice Coach",
      description: "Instant, natural verbal form adjustments like 'straighten your back' or 'lower your hips' as you move."
    },
    {
      icon: ShieldCheck,
      title: "Injury Risk Predictor",
      description: "Calculates stability, joint symmetry, and range deviation to flag risks before strain turns into injury."
    },
    {
      icon: Sparkles,
      title: "Gemini Workout Builder",
      description: "Deep personal customization. Generates target sets, reps, and tempos mapped directly to your capability."
    },
    {
      icon: TrendingUp,
      title: "Visual Cockpit Analytics",
      description: "Beautiful performance diagnostics showing form score paths, repetition velocities, and mobility gains."
    },
    {
      icon: Activity,
      title: "Advanced Biomechanical Reports",
      description: "Export full clinical analyses detailing joint flexing parameters, muscular loads, and active progressions."
    }
  ];

  const steps = [
    {
      num: "01",
      title: "Onboarding Diagnostics",
      desc: "Complete our biomechanical assessment detailing fitness targets, active thresholds, and current physical limits."
    },
    {
      num: "02",
      title: "Calibrate Camera",
      desc: "Set up any phone, tablet, or laptop camera in a well-lit room. Our AI tracks key joints instantly in 2D."
    },
    {
      num: "03",
      title: "Start Active Training",
      desc: "Receive real-time repetition counting, visual skeletal mapping, and high-fidelity verbal feedback."
    },
    {
      num: "04",
      title: "Unlock Analytics",
      desc: "Review custom biomechanical reports detailing movement scores, progress timelines, and future focuses."
    }
  ];

  return (
    <div className="min-h-screen bg-obsidian text-white flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-24 md:pt-20 md:pb-36 flex-grow flex items-center">
        {/* Neon Background Accents */}
        <div className="absolute top-1/4 left-1/4 -z-10 h-72 w-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-electric-indigo/15 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 -z-10 h-96 w-96 translate-x-1/2 translate-y-1/2 rounded-full bg-electric-blue/10 blur-3xl" />

        <div className="mx-auto max-w-7xl px-6 w-full">
          <div className="grid gap-12 lg:grid-cols-12 lg:items-center">
            {/* Hero Left Content */}
            <motion.div 
              className="lg:col-span-7 flex flex-col gap-6"
              initial="hidden"
              animate="visible"
              variants={containerVariants}
            >
              <motion.div variants={itemVariants} className="inline-flex items-center gap-2 rounded-full bg-white/5 border border-white/10 px-4 py-1.5 text-sm font-medium w-fit">
                <Sparkles className="h-4 w-4 text-electric-blue animate-pulse" />
                <span className="text-zinc-300">Powered by MediaPipe & Gemini API</span>
              </motion.div>

              <motion.h1 
                variants={itemVariants}
                className="font-space text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl lg:text-7xl leading-[1.1]"
              >
                Your AI Personal Trainer &{" "}
                <span className="bg-gradient-to-r from-electric-blue via-electric-indigo to-cyber-purple bg-clip-text text-transparent">
                  Injury Prevention Coach
                </span>
              </motion.h1>

              <motion.p 
                variants={itemVariants}
                className="text-lg md:text-xl text-zinc-400 max-w-2xl font-light leading-relaxed"
              >
                Train safer and smarter. FitGuardian AI uses advanced computer vision to track your exercise form in real time through your webcam. Get live voice corrections, count reps, and prevent injuries instantly.
              </motion.p>

              <motion.div 
                variants={itemVariants}
                className="flex flex-col sm:flex-row gap-4 pt-4"
              >
                <Link
                  href={user ? "/dashboard" : "/auth?mode=register"}
                  className="group flex items-center justify-center gap-2 rounded-xl bg-gradient-cyber px-8 py-4 font-bold text-obsidian shadow-lg shadow-electric-blue/20 hover:shadow-electric-blue/35 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
                >
                  Start Free Assessment
                  <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <Link
                  href="#how-it-works"
                  className="flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/3 hover:bg-white/7 px-8 py-4 font-bold transition-all"
                >
                  <Play className="h-4 w-4 text-electric-blue fill-electric-blue" />
                  See How It Works
                </Link>
              </motion.div>

              {/* Social Proof metrics */}
              <motion.div 
                variants={itemVariants}
                className="grid grid-cols-3 gap-6 pt-10 border-t border-white/5 mt-6 max-w-md"
              >
                <div>
                  <h4 className="font-space text-2xl font-bold text-white">98.4%</h4>
                  <p className="text-xs text-zinc-500">Pose Accuracy</p>
                </div>
                <div>
                  <h4 className="font-space text-2xl font-bold text-white">100K+</h4>
                  <p className="text-xs text-zinc-500">Reps Tracked</p>
                </div>
                <div>
                  <h4 className="font-space text-2xl font-bold text-white">0%</h4>
                  <p className="text-xs text-zinc-500">Wearables Required</p>
                </div>
              </motion.div>
            </motion.div>

            {/* Hero Right Content - Simulated AI Camera Mockup */}
            <motion.div 
              className="lg:col-span-5 relative flex justify-center"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.8, delay: 0.2 }}
            >
              {/* Glowing ring */}
              <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-cyber opacity-15 blur-2xl animate-glow" />

              <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-zinc-950/80 p-4 w-full max-w-[420px] shadow-2xl">
                {/* Header elements */}
                <div className="flex items-center justify-between pb-3 border-b border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-xs font-semibold tracking-widest text-zinc-400">BIOMETRIC ACTIVE SCANNER</span>
                  </div>
                  <div className="rounded bg-white/5 border border-white/10 px-2 py-0.5 text-[10px] text-zinc-400">
                    60 FPS
                  </div>
                </div>

                {/* Simulated Pose Feed */}
                <div className="relative aspect-square w-full rounded-2xl bg-zinc-900 border border-white/5 mt-3 overflow-hidden flex items-center justify-center group">
                  {/* Grid overlay */}
                  <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:16px_16px]" />

                  {/* Draw simulated skeleton using SVG */}
                  <svg className="absolute inset-0 h-full w-full p-6 text-electric-blue" viewBox="0 0 200 200">
                    {/* Spine */}
                    <line x1="100" y1="40" x2="100" y2="120" stroke="currentColor" strokeWidth="2.5" />
                    {/* Shoulders */}
                    <line x1="60" y1="55" x2="140" y2="55" stroke="currentColor" strokeWidth="2.5" />
                    {/* Left Arm */}
                    <line x1="60" y1="55" x2="45" y2="90" stroke="currentColor" strokeWidth="2.5" />
                    <line x1="45" y1="90" x2="40" y2="125" stroke="currentColor" strokeWidth="2.5" />
                    {/* Right Arm */}
                    <line x1="140" y1="55" x2="155" y2="90" stroke="currentColor" strokeWidth="2.5" />
                    <line x1="155" y1="90" x2="160" y2="125" stroke="currentColor" strokeWidth="2.5" />
                    {/* Hips */}
                    <line x1="75" y1="120" x2="125" y2="120" stroke="currentColor" strokeWidth="2.5" />
                    {/* Left Leg */}
                    <line x1="75" y1="120" x2="70" y2="160" stroke="#00E5FF" strokeWidth="2.5" strokeDasharray="3 2" />
                    <line x1="70" y1="160" x2="65" y2="195" stroke="#00E5FF" strokeWidth="2.5" />
                    {/* Right Leg (Valgus knee highlighted in Pink/Red) */}
                    <line x1="125" y1="120" x2="110" y2="160" stroke="#FF007A" strokeWidth="3" />
                    <line x1="110" y1="160" x2="120" y2="195" stroke="#00E5FF" strokeWidth="2.5" />

                    {/* Joint nodes */}
                    <circle cx="100" cy="30" r="8" fill="#121214" stroke="currentColor" strokeWidth="2" /> {/* Head */}
                    <circle cx="60" cy="55" r="4.5" fill="#00E5FF" />
                    <circle cx="140" cy="55" r="4.5" fill="#00E5FF" />
                    <circle cx="45" cy="90" r="4.5" fill="#00E5FF" />
                    <circle cx="155" cy="90" r="4.5" fill="#00E5FF" />
                    <circle cx="40" cy="125" r="4" fill="#00E5FF" />
                    <circle cx="160" cy="125" r="4" fill="#00E5FF" />
                    <circle cx="75" cy="120" r="4.5" fill="#00E5FF" />
                    <circle cx="125" cy="120" r="4.5" fill="#00E5FF" />
                    
                    {/* Left Knee */}
                    <circle cx="70" cy="160" r="4.5" fill="#00E5FF" />
                    {/* Right Knee - Triggering correction */}
                    <circle cx="110" cy="160" r="6" fill="#FF007A" className="animate-ping" />
                    <circle cx="110" cy="160" r="4.5" fill="#FF007A" />

                    <circle cx="65" cy="195" r="4.5" fill="#00E5FF" />
                    <circle cx="120" cy="195" r="4.5" fill="#00E5FF" />
                  </svg>

                  {/* Dynamic overlay notification */}
                  <div className="absolute bottom-4 left-4 right-4 rounded-xl border border-red-500/20 bg-red-950/70 p-3 backdrop-blur-md flex items-center gap-3 animate-bounce">
                    <div className="rounded-lg bg-red-500 p-1.5">
                      <Volume2 className="h-4 w-4 text-white" />
                    </div>
                    <div>
                      <h5 className="text-xs font-bold text-red-400">CORRECTIVE VOICE FEEDBACK</h5>
                      <p className="text-[10px] text-zinc-300">"Push knees outward - avoid caving."</p>
                    </div>
                  </div>

                  {/* Rep Counter */}
                  <div className="absolute top-4 left-4 rounded-xl bg-black/60 px-3 py-1.5 border border-white/5 backdrop-blur-md">
                    <span className="text-[9px] block text-zinc-400 font-semibold tracking-widest">SQUATS</span>
                    <span className="font-space text-xl font-black text-white">REPS: 12</span>
                  </div>

                  {/* Form Accuracy indicator */}
                  <div className="absolute top-4 right-4 rounded-xl bg-black/60 px-3 py-1.5 border border-white/5 backdrop-blur-md text-right">
                    <span className="text-[9px] block text-zinc-400 font-semibold tracking-widest">ACCURACY</span>
                    <span className="font-space text-xl font-black text-emerald-400">88%</span>
                  </div>
                </div>

                {/* Biometric logs at footer */}
                <div className="grid grid-cols-2 gap-4 mt-4 pt-3 border-t border-white/5">
                  <div>
                    <span className="text-[9px] block text-zinc-500 tracking-wider">KNEE VALGUS SCORE</span>
                    <span className="text-xs font-bold text-red-400">HIGH DEFLECTION</span>
                  </div>
                  <div>
                    <span className="text-[9px] block text-zinc-500 tracking-wider">HIP DEPTH ANGLE</span>
                    <span className="text-xs font-bold text-emerald-400">86° (OPTIMAL)</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Feature Showcase Grid */}
      <section id="features" className="py-24 bg-gradient-obsidian border-t border-white/5 relative">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col gap-4">
            <h2 className="font-space text-3xl font-extrabold sm:text-4xl md:text-5xl">
              Engineered for Precision Biomechanics
            </h2>
            <p className="text-base md:text-lg text-zinc-400 font-light">
              FitGuardian combines state-of-the-art computer vision models with real-time audio corrections to turn any workspace into a high-performance training studio.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {features.map((feat, index) => {
              const Icon = feat.icon;
              return (
                <div 
                  key={index}
                  className="group rounded-2xl border border-white/5 bg-white/3 p-8 hover:border-electric-blue/30 hover:bg-white/5 transition-all duration-300 flex flex-col gap-4"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/5 border border-white/10 group-hover:bg-gradient-cyber group-hover:text-obsidian group-hover:scale-105 transition-all duration-300 text-electric-blue">
                    <Icon className="h-5.5 w-5.5" />
                  </div>
                  <h3 className="font-space text-lg font-bold text-white tracking-wide">
                    {feat.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-zinc-400">
                    {feat.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* How It Works Steps */}
      <section id="how-it-works" className="py-24 border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col gap-4">
            <h2 className="font-space text-3xl font-extrabold sm:text-4xl md:text-5xl">
              Safer Movement in 4 Simple Steps
            </h2>
            <p className="text-base md:text-lg text-zinc-400 font-light">
              Get fully functional biomechanical coaching set up on your device in less than two minutes. Zero downloads required.
            </p>
          </div>

          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={index} className="relative flex flex-col gap-4">
                {/* Connector line for large screens */}
                {index < 3 && (
                  <div className="hidden lg:block absolute top-7 left-28 w-full border-t-2 border-dashed border-white/5 -z-10" />
                )}
                <div className="font-space text-5xl font-black bg-gradient-to-r from-electric-blue to-electric-indigo bg-clip-text text-transparent">
                  {step.num}
                </div>
                <h3 className="font-space text-lg font-bold text-white tracking-wide mt-2">
                  {step.title}
                </h3>
                <p className="text-sm leading-relaxed text-zinc-400">
                  {step.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Interactive Pricing Grid */}
      <section id="pricing" className="py-24 bg-gradient-obsidian border-t border-white/5">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center max-w-3xl mx-auto mb-16 flex flex-col gap-4">
            <h2 className="font-space text-3xl font-extrabold sm:text-4xl md:text-5xl">
              Transparent, Flexible Plans
            </h2>
            <p className="text-base md:text-lg text-zinc-400 font-light">
              Choose the depth of coaching that fits your schedule. Upgrade, downgrade, or cancel anytime.
            </p>
          </div>

          <div className="grid gap-8 md:max-w-4xl md:mx-auto lg:max-w-none lg:grid-cols-3">
            {/* Starter Plan */}
            <div className="rounded-2xl border border-white/5 bg-white/2 p-8 flex flex-col justify-between gap-6 hover:border-white/10 transition-all">
              <div className="flex flex-col gap-3">
                <span className="text-sm font-semibold tracking-widest text-zinc-400">STARTER</span>
                <div className="flex items-baseline font-space">
                  <span className="text-4xl font-extrabold">$0</span>
                  <span className="text-sm text-zinc-500">/ forever</span>
                </div>
                <p className="text-sm text-zinc-400 mt-2">Essential webcam skeletal feedback tools to practice core movements.</p>
                <hr className="my-4 border-white/5" />
                <ul className="flex flex-col gap-3.5 text-sm text-zinc-300">
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Squat movement visualizer
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Real-time skeleton canvas overlay
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Repetition counter
                  </li>
                  <li className="flex items-center gap-3 text-zinc-600 line-through">
                    No Live Audio Voice Coaching
                  </li>
                  <li className="flex items-center gap-3 text-zinc-600 line-through">
                    No Gemini AI custom plans
                  </li>
                </ul>
              </div>
              <Link
                href="/auth?mode=register"
                className="w-full text-center rounded-xl border border-white/10 hover:bg-white/5 py-3.5 font-bold transition-all mt-4"
              >
                Sign Up Free
              </Link>
            </div>

            {/* Pro Plan (Recommended) */}
            <div className="relative rounded-2xl border border-electric-blue/40 bg-zinc-950 p-8 flex flex-col justify-between gap-6 shadow-xl shadow-electric-blue/5">
              <div className="absolute top-0 right-8 -translate-y-1/2 rounded-full bg-gradient-cyber px-4 py-1 text-[11px] font-black text-obsidian tracking-wider">
                RECOMMENDED
              </div>
              <div className="flex flex-col gap-3">
                <span className="text-sm font-semibold tracking-widest text-electric-blue text-glow-blue">PRO ATHLETE</span>
                <div className="flex items-baseline font-space">
                  <span className="text-4xl font-extrabold">$19</span>
                  <span className="text-sm text-zinc-500">/ month</span>
                </div>
                <p className="text-sm text-zinc-400 mt-2">Comprehensive AI biomechanics coach with full live adjustments and reports.</p>
                <hr className="my-4 border-white/5" />
                <ul className="flex flex-col gap-3.5 text-sm text-zinc-300">
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Squats, Pushups, Planks & Lunges
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Real-time dynamic voice coach audio
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Injury Risk score dynamic prediction
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Gemini AI personalized workout generator
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Full History, Dashboard & printable reports
                  </li>
                </ul>
              </div>
              <Link
                href="/auth?mode=register"
                className="w-full text-center rounded-xl bg-gradient-cyber px-6 py-3.5 font-bold text-obsidian shadow-md hover:scale-[1.02] transition-all mt-4"
              >
                Unlock Pro Access
              </Link>
            </div>

            {/* Elite Plan */}
            <div className="rounded-2xl border border-white/5 bg-white/2 p-8 flex flex-col justify-between gap-6 hover:border-white/10 transition-all">
              <div className="flex flex-col gap-3">
                <span className="text-sm font-semibold tracking-widest text-zinc-400">ELITE PERFORMANCE</span>
                <div className="flex items-baseline font-space">
                  <span className="text-4xl font-extrabold">$49</span>
                  <span className="text-sm text-zinc-500">/ month</span>
                </div>
                <p className="text-sm text-zinc-400 mt-2">Includes personalized human trainer verification of your AI movement charts.</p>
                <hr className="my-4 border-white/5" />
                <ul className="flex flex-col gap-3.5 text-sm text-zinc-300">
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Everything in Pro Athletic tier
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Monthly video consultation with expert
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Custom physical therapy program sync
                  </li>
                  <li className="flex items-center gap-3">
                    <Check className="h-4.5 w-4.5 text-electric-blue shrink-0" />
                    Dedicated priority server connection
                  </li>
                </ul>
              </div>
              <Link
                href="/auth?mode=register"
                className="w-full text-center rounded-xl border border-white/10 hover:bg-white/5 py-3.5 font-bold transition-all mt-4"
              >
                Contact Performance Desk
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Conversion Banner */}
      <section className="py-20 border-t border-white/5 bg-zinc-950 relative overflow-hidden">
        <div className="absolute bottom-0 right-0 h-64 w-64 rounded-full bg-electric-blue/5 blur-3xl" />
        <div className="mx-auto max-w-5xl px-6 text-center flex flex-col items-center gap-6">
          <h2 className="font-space text-3xl font-extrabold sm:text-4xl md:text-5xl max-w-3xl leading-tight">
            Stop Guessing. Start Training With Biomechanical Certainty.
          </h2>
          <p className="text-base md:text-lg text-zinc-400 max-w-2xl font-light">
            Take the free onboarding assessment today and unlock AI-calibrated workout schedules tailored specifically to your active thresholds and spinal alignment.
          </p>
          <Link
            href={user ? "/dashboard" : "/auth?mode=register"}
            className="group flex items-center justify-center gap-2 rounded-xl bg-white px-8 py-4 font-bold text-obsidian shadow-lg hover:bg-zinc-100 hover:scale-[1.02] transition-all duration-300 mt-4"
          >
            Enter Training Studio
            <ArrowRight className="h-5 w-5 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Futuristic Footer */}
      <footer className="bg-obsidian border-t border-white/5 py-12 text-zinc-500 text-sm">
        <div className="mx-auto max-w-7xl px-6 grid gap-8 md:grid-cols-2 lg:grid-cols-4">
          <div className="flex flex-col gap-3">
            <span className="font-space font-bold text-white text-base">FITGUARDIAN AI</span>
            <p className="text-xs text-zinc-400 font-light leading-relaxed">
              Safer training through vision intelligence. FitGuardian AI is a Next-Gen personal trainer tracking biometrics to maximize output while limiting joint strain.
            </p>
          </div>
          <div>
            <h5 className="font-semibold text-white mb-3">Platform</h5>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link href="/#features" className="hover:text-white transition-colors">Features</Link></li>
              <li><Link href="/#how-it-works" className="hover:text-white transition-colors">Biomechanics</Link></li>
              <li><Link href="/#pricing" className="hover:text-white transition-colors">Pricing Options</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-white mb-3">Resources</h5>
            <ul className="flex flex-col gap-2 text-xs">
              <li><Link href="/reports" className="hover:text-white transition-colors">Injury Scoring</Link></li>
              <li><Link href="/coach" className="hover:text-white transition-colors">WASM Camera Engine</Link></li>
              <li><Link href="/" className="hover:text-white transition-colors">Google AI Studio</Link></li>
            </ul>
          </div>
          <div>
            <h5 className="font-semibold text-white mb-3">Compliance & Safety</h5>
            <p className="text-[11px] leading-relaxed text-zinc-500 font-light">
              FitGuardian AI biomechanical data remains entirely local to your client browser unless explicitly synced to your sandboxed Firestore records. Camera feeds are never stored or transmitted to external servers.
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-6 mt-12 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-600">
          <span>&copy; {new Date().getFullYear()} FitGuardian AI. All rights reserved.</span>
          <div className="flex gap-4">
            <Link href="/" className="hover:underline">Privacy Policy</Link>
            <Link href="/" className="hover:underline">Terms of Service</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
