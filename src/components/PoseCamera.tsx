"use client";

import React, { useEffect, useRef, useState } from "react";
import { useBiometrics } from "@/hooks/useBiometrics";
import { useAudioCoach } from "@/hooks/useAudioCoach";
import { 
  Volume2, 
  VolumeX, 
  RefreshCw, 
  Play, 
  Square, 
  CheckCircle,
  Activity,
  HeartCrack,
  Dumbbell
} from "lucide-react";

interface PoseCameraProps {
  exercise: string;
  onSessionComplete: (sessionData: any) => void;
}

export const PoseCamera: React.FC<PoseCameraProps> = ({ exercise, onSessionComplete }) => {
  const { metrics, processLandmarks, resetSession } = useBiometrics();
  const { speak, stopSpeaking } = useAudioCoach();

  // Refs
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poseInstanceRef = useRef<any>(null);
  const cameraInstanceRef = useRef<any>(null);

  // Component states
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [cameraPermission, setCameraPermission] = useState<boolean | null>(null);

  const speakFeedback = (text: string) => {
    if (audioEnabled) {
      speak(text);
    }
  };

  // 1. Asynchronously load MediaPipe CDN Scripts on Client browser
  useEffect(() => {
    let activeSetup = true;

    const loadScripts = async () => {
      try {
        if (typeof window === "undefined") return;

        // If scripts already loaded, resolve
        if ((window as any).Pose && (window as any).Camera) {
          if (activeSetup) setLoading(false);
          return;
        }

        // Ingress Pose CDN
        const poseScript = document.createElement("script");
        poseScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/pose/pose.js";
        poseScript.crossOrigin = "anonymous";
        poseScript.async = true;

        // Ingress Camera CDN
        const cameraScript = document.createElement("script");
        cameraScript.src = "https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js";
        cameraScript.crossOrigin = "anonymous";
        cameraScript.async = true;

        const scriptsPromise = new Promise<void>((resolve, reject) => {
          poseScript.onload = () => {
            document.head.appendChild(cameraScript);
          };
          cameraScript.onload = () => {
            resolve();
          };
          poseScript.onerror = reject;
          cameraScript.onerror = reject;
        });

        document.head.appendChild(poseScript);
        await scriptsPromise;

        if (activeSetup) setLoading(false);
      } catch (err) {
        console.error("Failed to fetch MediaPipe scripts from jsDelivr CDN:", err);
      }
    };

    loadScripts();

    return () => {
      activeSetup = false;
      // Stop and clean up cameras on unmount
      if (cameraInstanceRef.current) {
        cameraInstanceRef.current.stop();
      }
      stopSpeaking();
    };
  }, [stopSpeaking]);

  // 2. Start/Stop webcam stream
  const startCamera = async () => {
    if (typeof window === "undefined" || loading) return;
    setErrorMsg("");

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480, facingMode: "user" } 
      });
      
      setCameraPermission(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      
      resetSession();
      setActive(true);
      initializePoseDetector();
    } catch (err) {
      console.warn("Webcam access rejected:", err);
      setCameraPermission(false);
      setErrorMsg("Camera access denied. Please allow camera permissions.");
    }
  };

  const stopCamera = () => {
    if (cameraInstanceRef.current) {
      cameraInstanceRef.current.stop();
      cameraInstanceRef.current = null;
    }
    
    // Stop all video tracks
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }

    setActive(false);
    
    // Save session logs to parent dashboard
    if (metrics.repCount > 0 || metrics.plankDuration > 0) {
      onSessionComplete({
        exercise,
        reps: exercise === "Planks" ? 1 : metrics.repCount,
        durationSeconds: exercise === "Planks" ? metrics.plankDuration : 0,
        averageFormScore: metrics.formScore,
        stabilityScore: metrics.stabilityScore,
        symmetryScore: metrics.symmetryScore,
        injuryRiskScore: 100 - metrics.formScore,
        date: new Date().toISOString()
      });
    }
    
    resetSession();
  };

  const [errorMsg, setErrorMsg] = useState("");

  // 3. Initialize MediaPipe Detector
  const initializePoseDetector = () => {
    const Pose = (window as any).Pose;
    const Camera = (window as any).Camera;

    if (!Pose || !Camera || !videoRef.current) return;

    // Setup Pose configs
    const pose = new Pose({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/pose/${file}`
    });

    pose.setOptions({
      modelComplexity: 1,
      smoothLandmarks: true,
      minDetectionConfidence: 0.5,
      minTrackingConfidence: 0.5
    });

    pose.onResults(handlePoseResults);
    poseInstanceRef.current = pose;

    // Link video stream to Pose calculations
    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current && active) {
          await pose.send({ image: videoRef.current });
        }
      },
      width: 640,
      height: 480
    });

    camera.start();
    cameraInstanceRef.current = camera;
  };

  // 4. Handle Pose Results & Custom Neon Skeletal Canvas Draw
  const handlePoseResults = (results: any) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    // Clear Canvas
    ctx.clearRect(0, 0, width, height);

    // Draw Mirror image frame of camera
    ctx.save();
    ctx.scale(-1, 1);
    ctx.translate(-width, 0);
    ctx.drawImage(results.image, 0, 0, width, height);
    ctx.restore();

    if (results.poseLandmarks) {
      // Process landmarks for repetition/form tracking
      processLandmarks(results.poseLandmarks, exercise, speakFeedback);

      // Draw skeleton layout
      drawSkeletonOverlay(ctx, results.poseLandmarks, width, height);
    }
  };

  const drawSkeletonOverlay = (ctx: CanvasRenderingContext2D, landmarks: any[], w: number, h: number) => {
    // Custom drawing parameters
    ctx.lineWidth = 4;
    ctx.shadowBlur = 8;

    const drawLine = (p1Idx: number, p2Idx: number, color = "#00E5FF") => {
      const pt1 = landmarks[p1Idx];
      const pt2 = landmarks[p2Idx];

      if (pt1 && pt2 && pt1.visibility > 0.5 && pt2.visibility > 0.5) {
        // Map mirrored coordinates (x-mirroring)
        const x1 = w - pt1.x * w;
        const y1 = pt1.y * h;
        const x2 = w - pt2.x * w;
        const y2 = pt2.y * h;

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.strokeStyle = color;
        ctx.shadowColor = color;
        ctx.stroke();
      }
    };

    const drawNode = (idx: number, color = "#FFFFFF", radius = 5) => {
      const pt = landmarks[idx];
      if (pt && pt.visibility > 0.5) {
        const x = w - pt.x * w;
        const y = pt.y * h;
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, 2 * Math.PI);
        ctx.fillStyle = color;
        ctx.shadowColor = color;
        ctx.fill();
      }
    };

    // Joint Colors depending on form score (Flashing Neon Pink for posture alerts!)
    const activeColor = metrics.currentAlert.includes("caving") || metrics.currentAlert.includes("sagging") || metrics.currentAlert.includes("flaring") || metrics.currentAlert.includes("dropped")
      ? "#FF007A"
      : "#00E5FF";

    // 1. Shoulders & Hips Connector
    drawLine(11, 12, "#FFFFFF"); // Shoulders line
    drawLine(23, 24, "#FFFFFF"); // Hips line

    // 2. Torso (Spine box)
    drawLine(11, 23, "#FFFFFF");
    drawLine(12, 24, "#FFFFFF");

    // 3. Left Arm
    drawLine(11, 13, activeColor); // Shoulder -> Elbow
    drawLine(13, 15, "#00E5FF"); // Elbow -> Wrist

    // 4. Right Arm
    drawLine(12, 14, activeColor);
    drawLine(14, 16, "#00E5FF");

    // 5. Left Leg
    drawLine(23, 25, activeColor); // Hip -> Knee
    drawLine(25, 27, "#00E5FF"); // Knee -> Ankle

    // 6. Right Leg
    drawLine(24, 26, activeColor);
    drawLine(26, 28, "#00E5FF");

    // Draw Joint Points
    const jointIndices = [11, 12, 13, 14, 15, 16, 23, 24, 25, 26, 27, 28];
    jointIndices.forEach(idx => {
      const isKnee = idx === 25 || idx === 26;
      const isElbow = idx === 13 || idx === 14;
      const isHip = idx === 23 || idx === 24;

      if ((isKnee && activeColor === "#FF007A") || (isElbow && activeColor === "#FF007A") || (isHip && activeColor === "#FF007A")) {
        drawNode(idx, "#FF007A", 6.5);
      } else {
        drawNode(idx, "#00E5FF", 5.5);
      }
    });

    // Draw Nose/Head node
    drawNode(0, "#FFFFFF", 6.5);
  };

  return (
    <div className="w-full flex flex-col gap-6">
      {/* Dynamic Biometrics Top HUD */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Metric 1: Rep Counter or Time hold */}
        <div className="rounded-2xl border border-white/5 bg-zinc-950 p-4 text-center">
          <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">
            {exercise === "Planks" ? "HOLD INTERVAL" : "REPETITIONS"}
          </span>
          <span className="font-space text-3xl font-black text-white">
            {exercise === "Planks" ? `${metrics.plankDuration}s` : metrics.repCount}
          </span>
        </div>

        {/* Metric 2: Form Accuracy */}
        <div className="rounded-2xl border border-white/5 bg-zinc-950 p-4 text-center">
          <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">FORM ACCURACY</span>
          <span className={`font-space text-3xl font-black ${
            metrics.formScore > 85 ? "text-emerald-400" : metrics.formScore > 70 ? "text-amber-400" : "text-red-400"
          }`}>
            {metrics.formScore}%
          </span>
        </div>

        {/* Metric 3: Stability coefficient */}
        <div className="rounded-2xl border border-white/5 bg-zinc-950 p-4 text-center">
          <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">STABILITY INDEX</span>
          <span className="font-space text-3xl font-black text-white">{metrics.stabilityScore}%</span>
        </div>

        {/* Metric 4: Symmetry ratio */}
        <div className="rounded-2xl border border-white/5 bg-zinc-950 p-4 text-center">
          <span className="text-[9px] text-zinc-500 font-bold tracking-widest block uppercase">SYMMETRY COEFFICIENT</span>
          <span className="font-space text-3xl font-black text-white">{metrics.symmetryScore}%</span>
        </div>
      </div>

      {/* Main visual camera pane */}
      <div className="relative aspect-video w-full rounded-3xl border border-white/10 bg-zinc-950/80 overflow-hidden flex items-center justify-center shadow-2xl">
        {loading && (
          <div className="absolute inset-0 z-20 bg-zinc-950 flex flex-col items-center justify-center gap-3">
            <div className="h-10 w-10 rounded-full border-4 border-white/5 border-t-electric-blue animate-spin" />
            <span className="text-xs text-zinc-400 tracking-wider">Mounting MediaPipe Biometrics WASM...</span>
          </div>
        )}

        {errorMsg && (
          <div className="absolute inset-0 z-20 bg-zinc-950 px-6 text-center flex flex-col items-center justify-center gap-4">
            <HeartCrack className="h-12 w-12 text-red-500 animate-bounce" />
            <div>
              <h4 className="font-space font-bold text-white">Camera Access Required</h4>
              <p className="text-xs text-zinc-400 max-w-sm mt-1.5 leading-relaxed font-light">{errorMsg}</p>
            </div>
            <button
              onClick={startCamera}
              className="rounded-xl border border-white/15 hover:bg-white/5 px-6 py-2.5 text-xs font-semibold transition-all"
            >
              Retry Camera Connection
            </button>
          </div>
        )}

        {/* Hidden HTML Video element to feed pose engine */}
        <video
          ref={videoRef}
          className="hidden"
          width="640"
          height="480"
          playsInline
          muted
        />

        {/* Canvas Overlay for Mirrored Skeletal overlay */}
        <canvas
          ref={canvasRef}
          className="w-full h-full object-cover scale-x-[-1]"
          width="640"
          height="480"
        />

        {/* Dynamic Biomechanical Warning strip */}
        {active && (
          <div className={`absolute bottom-5 left-5 right-5 rounded-2xl border px-5 py-4 backdrop-blur-md flex items-center gap-4 animate-pulse ${
            metrics.currentAlert.includes("Form Excellent")
              ? "border-emerald-500/25 bg-emerald-950/70 text-emerald-400"
              : metrics.currentAlert.includes("caving") || metrics.currentAlert.includes("sagging") || metrics.currentAlert.includes("flaring") || metrics.currentAlert.includes("dropped")
              ? "border-red-500/25 bg-red-950/70 text-red-400"
              : "border-white/5 bg-black/60 text-zinc-300"
          }`}>
            <div className={`rounded-xl p-2 shrink-0 ${
              metrics.currentAlert.includes("Form Excellent")
                ? "bg-emerald-500 text-white"
                : metrics.currentAlert.includes("caving") || metrics.currentAlert.includes("sagging") || metrics.currentAlert.includes("flaring") || metrics.currentAlert.includes("dropped")
                ? "bg-red-500 text-white"
                : "bg-white/10 text-zinc-400"
            }`}>
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h5 className="text-[10px] font-bold tracking-widest uppercase text-zinc-400">BIOMECHANICAL LIVE REPORT</h5>
              <p className="text-sm font-bold leading-normal">{metrics.currentAlert}</p>
            </div>
          </div>
        )}
      </div>

      {/* Control Actions bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-zinc-950 border border-white/5 rounded-2xl p-4">
        {/* Exercise indicator */}
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-electric-blue shrink-0">
            <Dumbbell className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] text-zinc-500 font-bold block tracking-widest uppercase">TRACKED MOVEMENT</span>
            <span className="text-sm font-extrabold text-white">{exercise}</span>
          </div>
        </div>

        {/* Sound toggle and calibration action */}
        <div className="flex items-center gap-3 w-full sm:w-auto justify-end">
          <button
            onClick={() => setAudioEnabled(!audioEnabled)}
            className={`rounded-xl p-3 border transition-all cursor-pointer ${
              audioEnabled 
                ? "border-electric-blue/20 bg-electric-blue/5 text-electric-blue" 
                : "border-white/10 bg-white/3 text-zinc-500 hover:text-white"
            }`}
            title={audioEnabled ? "Disable AI Voice Coach" : "Enable AI Voice Coach"}
          >
            {audioEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </button>

          {!active ? (
            <button
              onClick={startCamera}
              className="flex items-center gap-2 rounded-xl bg-gradient-cyber text-obsidian px-6 py-3.5 text-sm font-black shadow-lg shadow-electric-blue/15 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            >
              <Play className="h-4.5 w-4.5 fill-obsidian" />
              Open Camera Studio
            </button>
          ) : (
            <button
              onClick={stopCamera}
              className="flex items-center gap-2 rounded-xl bg-red-500 text-white px-6 py-3.5 text-sm font-bold shadow-lg shadow-red-500/10 hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer"
            >
              <Square className="h-4.5 w-4.5 fill-white" />
              Complete Active Set
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
