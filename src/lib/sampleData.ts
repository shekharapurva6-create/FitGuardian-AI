export interface WorkoutHistoryItem {
  date: string;
  exercise: string;
  reps: number;
  durationSeconds?: number;
  averageFormScore: number;
  stabilityScore: number;
  symmetryScore: number;
  injuryRiskScore: number; // 0 - 100
}

export const SAMPLE_PROFILE = {
  age: 28,
  gender: "Male",
  height: 182, // cm
  weight: 79,  // kg
  goal: "Muscle Gain", // "Weight Loss", "Muscle Gain", "Athletic Performance", "General Fitness"
  experienceLevel: "Intermediate"
};

export const SAMPLE_ASSESSMENT = {
  activityLevel: "Moderately Active",
  injuries: "Slight left knee discomfort in deep squats",
  experienceLevel: "Intermediate",
  pushupsCount: 25,
  squatsCount: 35,
  date: new Date().toISOString()
};

export const SAMPLE_WORKOUT_HISTORY: WorkoutHistoryItem[] = [
  {
    date: "2026-05-26",
    exercise: "Squats",
    reps: 20,
    averageFormScore: 82,
    stabilityScore: 78,
    symmetryScore: 80,
    injuryRiskScore: 40 // Moderate
  },
  {
    date: "2026-05-27",
    exercise: "Pushups",
    reps: 15,
    averageFormScore: 88,
    stabilityScore: 92,
    symmetryScore: 90,
    injuryRiskScore: 18 // Low
  },
  {
    date: "2026-05-28",
    exercise: "Planks",
    reps: 1,
    durationSeconds: 60,
    averageFormScore: 90,
    stabilityScore: 85,
    symmetryScore: 100,
    injuryRiskScore: 12 // Low
  },
  {
    date: "2026-05-29",
    exercise: "Lunges",
    reps: 24,
    averageFormScore: 78,
    stabilityScore: 70,
    symmetryScore: 68,
    injuryRiskScore: 48 // Moderate (knee alignment caving)
  },
  {
    date: "2026-05-30",
    exercise: "Squats",
    reps: 30,
    averageFormScore: 94,
    stabilityScore: 90,
    symmetryScore: 92,
    injuryRiskScore: 15 // Low (improved depth and valgus control)
  },
  {
    date: "2026-05-31",
    exercise: "Pushups",
    reps: 20,
    averageFormScore: 92,
    stabilityScore: 94,
    symmetryScore: 92,
    injuryRiskScore: 10 // Low
  }
];

export const SAMPLE_BIOMETRIC_REPORT = {
  strengthScore: 78, // out of 100
  mobilityScore: 82, // out of 100
  enduranceScore: 74, // out of 100
  overallAccuracy: 88, // %
  overallInjuryRiskLevel: "Low", // "Low", "Moderate", "High"
  overallInjuryRiskScore: 23, // 0 - 100
  
  strengths: [
    "Excellent ankle and hip flexion range of motion, allowing for deep squat alignment.",
    "Highly symmetric weight distribution during plank holds (>95% alignment).",
    "Pacing and rhythmic control during pushup movements, avoiding eccentric acceleration."
  ],
  
  weaknesses: [
    "Lateral instability in the left knee (knee valgus) under load, specifically past 110 degrees of squat depth.",
    "Tendency to flare elbows out during pushups when fatiguing (reps 15+ caving to >75 degrees).",
    "Minor lumbar extension sag in long-duration planks (active holds past 45 seconds)."
  ],
  
  recommendations: [
    "Incorporate lateral band walks and single-leg glute bridges into warmups to address left knee valgus.",
    "Consciously rotate elbows inwards to 45 degrees relative to chest during pushups to reduce rotator cuff loading.",
    "Shorten plank intervals to 45 seconds while adding active hollow-body holds to strengthen transverse abdominis."
  ]
};

export const FALLBACK_GEMINI_WORKOUT = {
  workoutPlan: {
    weeklyFocus: "Hypertrophy & Biomechanical Corrective Alignment",
    days: [
      {
        day: "Monday",
        focus: "Lower Body Stability & Strength",
        exercises: [
          { name: "Goblet Squats (Focus on knee tracking)", sets: 3, reps: "10-12", tempo: "3-1-1-0", restSeconds: 90 },
          { name: "Glute Bridges with resistance band", sets: 3, reps: "15", tempo: "2-0-2-2", restSeconds: 60 },
          { name: "Reverse Lunges (Symmetric control)", sets: 3, reps: "10 per leg", tempo: "2-1-2-0", restSeconds: 60 }
        ]
      },
      {
        day: "Wednesday",
        focus: "Upper Body Postural Control",
        exercises: [
          { name: "Incline Pushups (Elbows tucked 45deg)", sets: 3, reps: "12-15", tempo: "2-1-2-0", restSeconds: 90 },
          { name: "Active Planks (Core engagement focus)", sets: 3, duration: "45 seconds", restSeconds: 60 },
          { name: "Dumbbell Bent-over Rows (Neutral spine)", sets: 3, reps: "12", tempo: "3-0-1-1", restSeconds: 90 }
        ]
      },
      {
        day: "Friday",
        focus: "Full Body Integration & Mobility",
        exercises: [
          { name: "Bodyweight Deep Squats (Calibrated depth)", sets: 3, reps: "15", tempo: "3-2-1-0", restSeconds: 60 },
          { name: "Standard Pushups (Push through scapulae)", sets: 3, reps: "10", tempo: "2-1-2-0", restSeconds: 90 },
          { name: "Bird Dogs (Stability hold)", sets: 3, reps: "12 reps (6s hold)", restSeconds: 45 }
        ]
      }
    ],
    progressionTips: "Increase weight or reps only when Form Accuracy exceeds 90% consistently. If you feel any valgus knee discomfort, decrease load immediately and focus on hip abduction glute activation."
  }
};
