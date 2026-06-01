"use client";

import { useState, useRef, useCallback } from "react";

export interface JointPoint {
  x: number;
  y: number;
  z: number;
  visibility: number;
}

export interface BiometricMetrics {
  kneeAngle: number;
  elbowAngle: number;
  hipAngle: number;
  repCount: number;
  formScore: number;
  stabilityScore: number;
  symmetryScore: number;
  currentAlert: string;
  stage: "up" | "down" | "hold";
  plankDuration: number;
}

export const useBiometrics = () => {
  const [metrics, setMetrics] = useState<BiometricMetrics>({
    kneeAngle: 180,
    elbowAngle: 180,
    hipAngle: 180,
    repCount: 0,
    formScore: 100,
    stabilityScore: 100,
    symmetryScore: 100,
    currentAlert: "Ready - Align yourself in the frame.",
    stage: "up",
    plankDuration: 0
  });

  // State trackers using refs to avoid React re-renders in tight canvas animation loops (60fps)
  const repCounter = useRef<number>(0);
  const movementStage = useRef<"up" | "down" | "hold">("up");
  const formScores = useRef<number[]>([]);
  const stabilityLogs = useRef<number[]>([]);
  const symmetryLogs = useRef<number[]>([]);
  
  // Planks
  const plankTimer = useRef<any>(null);
  const activePlankSeconds = useRef<number>(0);

  // Vector calculation helper: Angle between three 2D points with B as vertex
  const calculateAngle = (a: JointPoint, b: JointPoint, c: JointPoint): number => {
    const ab = { x: a.x - b.x, y: a.y - b.y };
    const cb = { x: c.x - b.x, y: c.y - b.y };

    const dotProduct = ab.x * cb.x + ab.y * cb.y;
    const magAB = Math.sqrt(ab.x * ab.x + ab.y * ab.y);
    const magCB = Math.sqrt(cb.x * cb.x + cb.y * cb.y);

    if (magAB === 0 || magCB === 0) return 180;

    const cosTheta = dotProduct / (magAB * magCB);
    // Clamp to prevent NaN
    const clampedCos = Math.max(-1, Math.min(1, cosTheta));
    const angleRad = Math.acos(clampedCos);
    return Math.round((angleRad * 180) / Math.PI);
  };

  const resetSession = useCallback(() => {
    repCounter.current = 0;
    movementStage.current = "up";
    formScores.current = [];
    stabilityLogs.current = [];
    symmetryLogs.current = [];
    activePlankSeconds.current = 0;
    if (plankTimer.current) {
      clearInterval(plankTimer.current);
      plankTimer.current = null;
    }
    setMetrics({
      kneeAngle: 180,
      elbowAngle: 180,
      hipAngle: 180,
      repCount: 0,
      formScore: 100,
      stabilityScore: 100,
      symmetryScore: 100,
      currentAlert: "Calibrated - Begin exercise.",
      stage: "up",
      plankDuration: 0
    });
  }, []);

  const processLandmarks = useCallback((landmarks: JointPoint[], exercise: string, speakFeedback: (t: string) => void) => {
    if (!landmarks || landmarks.length === 0) return;

    // Core Joints Indexes mapping
    // Left side: Shoulder (11), Elbow (13), Wrist (15), Hip (23), Knee (25), Ankle (27)
    // Right side: Shoulder (12), Elbow (14), Wrist (16), Hip (24), Knee (26), Ankle (28)
    const lShoulder = landmarks[11];
    const rShoulder = landmarks[12];
    const lElbow = landmarks[13];
    const rElbow = landmarks[14];
    const lWrist = landmarks[15];
    const rWrist = landmarks[16];
    const lHip = landmarks[23];
    const rHip = landmarks[24];
    const lKnee = landmarks[25];
    const rKnee = landmarks[26];
    const lAnkle = landmarks[27];
    const rAnkle = landmarks[28];

    // Visibility Check
    const minVisibility = 0.55;
    const bodyVisible = 
      lShoulder?.visibility > minVisibility &&
      rShoulder?.visibility > minVisibility &&
      lHip?.visibility > minVisibility &&
      rHip?.visibility > minVisibility &&
      lKnee?.visibility > minVisibility &&
      rKnee?.visibility > minVisibility;

    if (!bodyVisible) {
      setMetrics(prev => ({
        ...prev,
        currentAlert: "Align full body in the camera frame."
      }));
      return;
    }

    // Average calculations across left/right for better robustness
    const kneeAngle = Math.round(
      (calculateAngle(lHip, lKnee, lAnkle) + calculateAngle(rHip, rKnee, rAnkle)) / 2
    );
    const elbowAngle = Math.round(
      (calculateAngle(lShoulder, lElbow, lWrist) + calculateAngle(rShoulder, rElbow, rWrist)) / 2
    );
    const hipAngle = Math.round(
      (calculateAngle(lShoulder, lHip, lAnkle) + calculateAngle(rShoulder, rHip, rAnkle)) / 2
    );

    let alert = "Form Excellent - Keep going!";
    let currentPenalty = 0;
    
    // Joint stability coefficient (Z coordinate fluctuations)
    const stability = Math.max(70, Math.round(100 - (Math.abs(lShoulder.z) + Math.abs(rShoulder.z)) * 120));
    stabilityLogs.current.push(stability);

    // Left vs Right symmetry tracker
    const leftHipKnee = Math.abs(lHip.y - lKnee.y);
    const rightHipKnee = Math.abs(rHip.y - rKnee.y);
    const symmetry = Math.max(60, Math.round(100 - Math.abs(leftHipKnee - rightHipKnee) * 200));
    symmetryLogs.current.push(symmetry);

    // ----------------------------------------------------
    // SQUAT BIOMECHANICS ENGINE
    // ----------------------------------------------------
    if (exercise === "Squats") {
      // 1. Depth check
      if (kneeAngle < 100) {
        if (movementStage.current === "up") {
          movementStage.current = "down";
        }
      }
      
      // Valgus detection: Knee horizontal distance vs Hip horizontal distance
      const kneeWidth = Math.abs(lKnee.x - rKnee.x);
      const hipWidth = Math.abs(lHip.x - rHip.x);
      const ankleWidth = Math.abs(lAnkle.x - rAnkle.x);

      // Knees should stay tracking roughly over feet (ankle width). If knees cave below 85% hip width, trigger valgus
      if (kneeAngle < 120 && kneeWidth < hipWidth * 0.85) {
        alert = "Knees caving! Push knees outward.";
        currentPenalty += 20;
        speakFeedback("Push your knees out");
      }

      // Rounded spine check: hip-shoulder tilt angle
      if (kneeAngle < 110 && hipAngle < 75) {
        alert = "Keep your chest up - flat back.";
        currentPenalty += 15;
        speakFeedback("Straighten your back");
      }

      // Repetition logic
      if (movementStage.current === "down" && kneeAngle > 155) {
        // Complete repetition
        repCounter.current += 1;
        movementStage.current = "up";
        
        // Depth accuracy check
        const bottomDepth = kneeAngle;
        if (bottomDepth > 115) {
          alert = "Shallow depth. Go deeper next rep.";
          speakFeedback("Go deeper");
          formScores.current.push(70);
        } else {
          alert = "Great repetition! Excellent depth.";
          speakFeedback(`rep ${repCounter.current}`);
          formScores.current.push(Math.max(80, 100 - currentPenalty));
        }
      }
    }

    // ----------------------------------------------------
    // PUSHUP BIOMECHANICS ENGINE
    // ----------------------------------------------------
    else if (exercise === "Pushups") {
      // 1. Stage tracking
      if (elbowAngle < 95) {
        if (movementStage.current === "up") {
          movementStage.current = "down";
        }
      }

      // Hip Sag check: hip-shoulder-ankle line alignment (should stay straight ~170+)
      if (hipAngle < 160) {
        alert = "Hips sagging! Engage core and tuck pelvis.";
        currentPenalty += 20;
        speakFeedback("Keep your core engaged");
      }

      // Elbow Flare: check relative positioning of elbow vs shoulder/wrist
      const shoulderElbowWidth = Math.abs(lShoulder.x - lElbow.x);
      const shoulderWristWidth = Math.abs(lShoulder.x - lWrist.x);
      if (elbowAngle < 120 && shoulderElbowWidth > shoulderWristWidth * 1.5) {
        alert = "Elbows flaring! Tuck elbows to 45 degrees.";
        currentPenalty += 15;
        speakFeedback("Tuck your elbows");
      }

      // Repetition logic
      if (movementStage.current === "down" && elbowAngle > 155) {
        repCounter.current += 1;
        movementStage.current = "up";
        alert = "Excellent pushup form.";
        speakFeedback(`rep ${repCounter.current}`);
        formScores.current.push(Math.max(80, 100 - currentPenalty));
      }
    }

    // ----------------------------------------------------
    // PLANK BIOMECHANICS ENGINE (TIME-BASED HOLD TRACKING)
    // ----------------------------------------------------
    else if (exercise === "Planks") {
      // Core alignment checks
      const isPlankAligned = hipAngle > 165 && hipAngle < 195;
      
      if (isPlankAligned) {
        alert = "Plank active - excellent core locked.";
        movementStage.current = "hold";
        
        // Start duration timer
        if (!plankTimer.current) {
          speakFeedback("Plank started. Hold it.");
          plankTimer.current = setInterval(() => {
            activePlankSeconds.current += 1;
            setMetrics(prev => ({
              ...prev,
              plankDuration: activePlankSeconds.current
            }));
            
            // Speak time notifications
            if (activePlankSeconds.current % 15 === 0) {
              speakFeedback(`${activePlankSeconds.current} seconds`);
            }
          }, 1000);
        }
      } else {
        // Core alignment violation
        if (hipAngle <= 165) {
          alert = "Hips dropped! Lift hips up.";
          currentPenalty += 25;
          speakFeedback("Lift your hips");
        } else {
          alert = "Hips too high! Flatten your back.";
          currentPenalty += 20;
          speakFeedback("Lower your hips");
        }
        
        // Pause timer
        if (plankTimer.current) {
          clearInterval(plankTimer.current);
          plankTimer.current = null;
          speakFeedback("Form violation. Hold paused.");
        }
      }
    }

    // ----------------------------------------------------
    // LUNGE BIOMECHANICS ENGINE
    // ----------------------------------------------------
    else if (exercise === "Lunges") {
      if (kneeAngle < 100) {
        if (movementStage.current === "up") {
          movementStage.current = "down";
        }
      }

      // Balance tracking: Left vs Right ankle displacement
      if (symmetry < 75) {
        alert = "Asymmetric shift! Center your torso.";
        currentPenalty += 15;
        speakFeedback("Center your balance");
      }

      // Repetition logic
      if (movementStage.current === "down" && kneeAngle > 160) {
        repCounter.current += 1;
        movementStage.current = "up";
        alert = "Lunge rep registered.";
        speakFeedback(`rep ${repCounter.current}`);
        formScores.current.push(Math.max(80, 100 - currentPenalty));
      }
    }

    // Update state variables
    const activeFormScore = formScores.current.length > 0 
      ? Math.round(formScores.current.reduce((a, b) => a + b, 0) / formScores.current.length)
      : Math.round(100 - currentPenalty);

    const avgStability = Math.round(stabilityLogs.current.reduce((a, b) => a + b, 0) / stabilityLogs.current.length);
    const avgSymmetry = Math.round(symmetryLogs.current.reduce((a, b) => a + b, 0) / symmetryLogs.current.length);

    setMetrics({
      kneeAngle,
      elbowAngle,
      hipAngle,
      repCount: repCounter.current,
      formScore: activeFormScore,
      stabilityScore: avgStability || 95,
      symmetryScore: avgSymmetry || 95,
      currentAlert: alert,
      stage: movementStage.current,
      plankDuration: activePlankSeconds.current
    });

  }, [calculateAngle]);

  return { metrics, processLandmarks, resetSession };
};
