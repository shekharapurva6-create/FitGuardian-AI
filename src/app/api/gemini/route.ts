import { NextResponse } from "next/server";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { profile, assessment } = body;

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.warn("GEMINI_API_KEY is missing. Returning high-fidelity fallback workout program.");
      return NextResponse.json(getFallbackPlan(profile, assessment));
    }

    // High-fidelity instructions for the AI Personal Trainer
    const systemPrompt = `You are a world-class Biomechanics Expert, Sports Physical Therapist, and Elite Personal Trainer.
Generate a highly personalized weekly workout routine in JSON format.
The plan must address their training goal, take into account their physical limitations, age, weight, and fitness experience.

USER STATISTICS:
- Age: ${profile?.age || 28} years old
- Gender: ${profile?.gender || "Male"}
- Height: ${profile?.height || 180} cm
- Weight: ${profile?.weight || 78} kg
- Fitness Experience: ${profile?.experienceLevel || "Intermediate"}
- Primary Goal: ${profile?.goal || "General Fitness"}
- Active Level: ${assessment?.activityLevel || "Moderately Active"}
- Stated Injuries / Discomforts: ${assessment?.injuries || "None"}
- Maximum Squats Capacity: ${assessment?.squatsCount || 30} reps
- Maximum Pushups Capacity: ${assessment?.pushupsCount || 20} reps

JSON OUTPUT SCHEMA SPECIFICATION:
You MUST return a JSON object containing exactly this structure. Do not add markdown backticks or wrappers. Return ONLY the raw JSON string:
{
  "weeklyFocus": "Brief focus statement (string)",
  "days": [
    {
      "day": "Monday (or other day name)",
      "focus": "Focus of the workout session (string)",
      "exercises": [
        {
          "name": "Exercise name (string)",
          "sets": 3 (number),
          "reps": "Target reps (string, e.g. '10-12' or '30s hold')",
          "tempo": "Tempo guide (string, e.g. '3-1-1-0' or '2-0-2-0' - explain tempo in advice if needed)",
          "restSeconds": 60 (number)
        }
      ]
    }
  ],
  "progressionTips": "Actionable, concrete advice for safely increasing load, tempo modifications, or active stretches to support their specific injuries (string)"
}

Ensure all exercises strictly accommodate their stated injuries: ${assessment?.injuries || "None"}. Specifically design stretches and joint warmups before lower body load if they have knee issues, and avoid high shoulder pressure if they have rotator cuff strains. Keep tempos slow (e.g. 3s eccentric, 1s hold, 1s concentric) to ensure joint protection and correct form.`;

    const apiURL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const response = await fetch(apiURL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: systemPrompt
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: "application/json"
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Gemini API returned code ${response.status}: ${errorText}`);
    }

    const resData = await response.json();
    const rawText = resData.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!rawText) {
      throw new Error("Empty response returned from Gemini endpoint.");
    }

    // Try parsing the response to verify it's clean JSON
    const parsedData = JSON.parse(rawText.trim());
    return NextResponse.json({ workoutPlan: parsedData });

  } catch (error: any) {
    console.error("Gemini API Route Error. Falling back to local data adapter:", error);
    // Graceful fallback to prevent user crashes
    return NextResponse.json(getFallbackPlan(null, null));
  }
}

// ----------------------------------------------------
// LOCAL WORKOUT GENERATOR (FALLBACK SHIELD ENGINE)
// ----------------------------------------------------
function getFallbackPlan(profile: any, assessment: any) {
  const goal = profile?.goal || "General Fitness";
  const injuries = assessment?.injuries || "None";
  const squats = assessment?.squatsCount || 30;
  const pushups = assessment?.pushupsCount || 20;

  let weeklyFocus = "General Functional Conditioning & Spine Stability";
  let routines: any[] = [];
  let progression = "Increase repetitions by 10% each week only if form accuracy averages above 90% in MediaPipe.";

  if (goal === "Muscle Gain") {
    weeklyFocus = "Hypertrophy-focused Progressive Overload with Active Joint Warmups";
    routines = [
      {
        day: "Monday",
        focus: "Lower Body Force & Knee Alignment",
        exercises: [
          { name: "Goblet Squats (slow eccentric)", sets: 4, reps: `${Math.round(squats * 0.4)}-${Math.round(squats * 0.6)}`, tempo: "3-1-1-0", restSeconds: 90 },
          { name: "Glute Bridge Holds (activate glute medius)", sets: 3, reps: "12 (5s hold)", tempo: "2-0-2-5", restSeconds: 60 },
          { name: "Symmetric Split Squats", sets: 3, reps: "10 per side", tempo: "2-1-2-0", restSeconds: 60 }
        ]
      },
      {
        day: "Wednesday",
        focus: "Upper Body Hypertrophy & Elbow Tracking",
        exercises: [
          { name: "Standard Pushups (focus on elbow tuck)", sets: 4, reps: `${Math.round(pushups * 0.5)}-${Math.round(pushups * 0.7)}`, tempo: "2-1-2-0", restSeconds: 90 },
          { name: "Dumbbell Bent-over Rows (flat lumbar spine)", sets: 3, reps: "10-12", tempo: "3-0-1-1", restSeconds: 60 },
          { name: "Plank Shoulder Taps (stability focus)", sets: 3, reps: "16 taps", tempo: "1-1-1-0", restSeconds: 60 }
        ]
      },
      {
        day: "Friday",
        focus: "Full Body Stability & Posture Integration",
        exercises: [
          { name: "Deep Bodyweight Squats (hold bottom phase)", sets: 3, reps: `${Math.round(squats * 0.6)}`, tempo: "3-2-1-0", restSeconds: 90 },
          { name: "Tucked-Elbow Pushups (neutral neck alignment)", sets: 3, reps: `${Math.round(pushups * 0.4)}`, tempo: "2-1-2-0", restSeconds: 90 },
          { name: "Standard Forearm Plank hold", sets: 3, reps: "45-60 seconds", tempo: "N/A", restSeconds: 60 }
        ]
      }
    ];
  } else if (goal === "Weight Loss") {
    weeklyFocus = "High-Intensity Functional Metabolic Conditioning & Core Endurance";
    routines = [
      {
        day: "Monday",
        focus: "Lower Body Metabolic Circuit",
        exercises: [
          { name: "Speed Bodyweight Squats", sets: 3, reps: `${Math.round(squats * 0.6)}`, tempo: "1-0-1-0", restSeconds: 45 },
          { name: "Alternating Reverse Lunges", sets: 3, reps: "20 reps", tempo: "2-0-2-0", restSeconds: 45 },
          { name: "Symmetric Lateral Band Walks", sets: 3, reps: "15 reps per direction", tempo: "1-0-1-0", restSeconds: 45 }
        ]
      },
      {
        day: "Wednesday",
        focus: "Upper Body Endurance & Pace",
        exercises: [
          { name: "Paced Pushups (consistent tempo)", sets: 3, reps: `${Math.round(pushups * 0.6)}`, tempo: "2-0-2-0", restSeconds: 60 },
          { name: "Active Forearm Plank holds", sets: 3, reps: "45 seconds", tempo: "N/A", restSeconds: 45 },
          { name: "Bird Dogs (alternate with core locked)", sets: 3, reps: "16 reps", tempo: "2-2-2-0", restSeconds: 45 }
        ]
      },
      {
        day: "Friday",
        focus: "Full Body Caloric Output Circuit",
        exercises: [
          { name: "Deep Squats to Calf Raise", sets: 3, reps: "15", tempo: "2-0-1-0", restSeconds: 45 },
          { name: "Tucked-Elbow Pushup holds (half-way down)", sets: 3, reps: `${Math.round(pushups * 0.3)} (3s hold)`, tempo: "2-3-2-0", restSeconds: 60 },
          { name: "High Plank Knee-to-Chest holds", sets: 3, reps: "12 per leg", tempo: "2-1-2-0", restSeconds: 45 }
        ]
      }
    ];
  } else {
    // Default / General Fitness
    weeklyFocus = "Symmetric Range of Motion & Core Stability Core Strengthening";
    routines = [
      {
        day: "Monday",
        focus: "Hips & Spine Activation",
        exercises: [
          { name: "Bodyweight Squats (focus on hip crease depth)", sets: 3, reps: "12-15", tempo: "3-1-1-0", restSeconds: 75 },
          { name: "Forearm Plank Holds (spine elongation)", sets: 3, reps: "45 seconds", tempo: "N/A", restSeconds: 60 },
          { name: "Cat-Cow Stretch (lumbar spine warmup)", sets: 2, reps: "10 flows", tempo: "slow flow", restSeconds: 30 }
        ]
      },
      {
        day: "Wednesday",
        focus: "Upper Body Alignment & Rotator Cuff Protection",
        exercises: [
          { name: "Incline Wall/Chair Pushups", sets: 3, reps: "10-12", tempo: "2-1-2-0", restSeconds: 75 },
          { name: "Prone Y-T-W Raises (scapular retractors)", sets: 3, reps: "12 reps", tempo: "2-1-2-1", restSeconds: 60 },
          { name: "Bird Dogs (maintain absolute hip level)", sets: 3, reps: "12 reps", tempo: "2-2-2-0", restSeconds: 45 }
        ]
      },
      {
        day: "Friday",
        focus: "Lower Body Lateral Tracking & Abduction",
        exercises: [
          { name: "Bodyweight Lunges (track knee over middle toe)", sets: 3, reps: "10 per leg", tempo: "2-1-2-0", restSeconds: 60 },
          { name: "Single-leg Glute Bridges", sets: 3, reps: "10 per side", tempo: "2-0-2-1", restSeconds: 60 },
          { name: "Active Forearm Plank holds", sets: 3, reps: "40 seconds", tempo: "N/A", restSeconds: 60 }
        ]
      }
    ];
  }

  // Inject injury corrective comments into progression
  if (injuries !== "None" && injuries.toLowerCase() !== "none") {
    progression = `IMPORTANT PRECAUTION FOR: "${injuries}". Incorporate 5 minutes of targeted mobility warmups before beginning. Focus heavily on slow movements (increase eccentric phase to 4 seconds) to stabilize the joints. If you feel any pinch or discomfort, stop immediately and reduce depth.`;
  }

  return {
    workoutPlan: {
      weeklyFocus,
      days: routines,
      progressionTips: progression
    }
  };
}
