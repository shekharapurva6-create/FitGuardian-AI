# Implementation Plan - FitGuardian AI

FitGuardian AI is a production-ready, real-time AI fitness coaching and injury prevention platform. It uses client-side MediaPipe Pose tracking to analyze biomechanics, calculates joint angles to evaluate form and count repetitions, provides dynamic audio-visual corrections, generates customized workout routines using the Gemini API, and tracks long-term fitness performance in a premium dashboard.

---

## User Review Required

> [!IMPORTANT]
> **Firebase & Gemini Setup Prerequisites**
> 
> To support fully working Next.js App Router integrations for authentication and AI generation:
> 1. We will establish a local mock capability that allows the entire application to run seamlessly *immediately* in the browser if no environment variables are present.
> 2. We will provide a robust `.env.example` template. Adding your `NEXT_PUBLIC_FIREBASE_API_KEY`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`, and `GEMINI_API_KEY` will immediately switch the application to live cloud services without changing any code.

> [!TIP]
> **MediaPipe Loading Strategy**
> 
> To prevent Server-Side Rendering (SSR) crashes in Next.js 15, we will load MediaPipe's Pose and Camera utilities dynamically from jsDelivr CDN (`@mediapipe/pose` and `@mediapipe/camera_utils`) on the client-side. This is the most reliable way to integrate heavy WASM-based pose engines in modern React/Next.js frameworks.

---

## Technical Architecture & Core Modules

We will organize the code under a clean, modular Next.js 15 structure inside `src/`.

```mermaid
graph TD
    A[Webcam Feed] --> B[MediaPipe Pose Engine CDN]
    B --> C[Real-Time Pose Overlay Canvas]
    B --> D[Form Correction Engine]
    D --> |Angles, Stability, Reps| E[AI Voice Coach Speech API]
    D --> |Biomechanical State| F[Injury Risk Predictor]
    F --> |Metrics & Scores| G[Firestore Sync Component]
    H[User Profile & Assessment] --> |Firestore Data| I[Gemini AI Workout Gen]
    I --> |Personalized Plan| J[User Dashboard & Recharts]
    G --> |History & Trends| J
```

### 1. Biomechanical Calculation Engine
We will calculate joint angles in 2D vector space using the standard formula:
$$\theta = \arccos\left(\frac{\vec{u} \cdot \vec{v}}{\|\vec{u}\| \|\vec{v}\|}\right)$$

Where:
* **Squat Knee Angle**: Derived from Hip $\rightarrow$ Knee and Ankle $\rightarrow$ Knee vectors.
* **Pushup Elbow Angle**: Derived from Shoulder $\rightarrow$ Elbow and Wrist $\rightarrow$ Elbow vectors.
* **Plank Hip Angle**: Derived from Shoulder $\rightarrow$ Hip and Ankle $\rightarrow$ Hip vectors.

### 2. Form Correction Logic
* **Squats**:
  * *Valgus*: Triggered when knees cave inwards relative to ankle width.
  * *Depth*: Shallow warning if reps peak at an angle $> 100^\circ$. Go for optimal deep squat ($< 90^\circ$).
  * *Rounded Back*: Alerts if shoulder-hip angle bends excessively forward in the bottom phase.
* **Pushups**:
  * *Hip Sag*: Warns if hip vertical position dips below the line connecting shoulders and ankles.
  * *Elbow Flare*: Detects if elbows are angled $> 75^\circ$ outwards relative to the torso.
  * *Incomplete Range*: Warning if minimum elbow angle is $> 95^\circ$.
* **Planks**:
  * *Hip Drop / Rise*: Active timer stops and warns if hip deviates from shoulder-ankle straight line.

---

## Directory Structure

We will bootstrap the application with the following setup:

```
FitGuardian-AI/
├── public/
│   └── assets/                  # High-quality SVGs & brand assets
├── src/
│   ├── app/                     # App Router
│   │   ├── layout.tsx           # Global layout with Fonts & Theme
│   │   ├── page.tsx             # Premium Landing Page
│   │   ├── auth/                # Login & Signup pages (Firebase)
│   │   ├── assessment/          # Interactive multi-step fitness assessment
│   │   ├── profile/             # Profile management UI
│   │   ├── dashboard/           # Metrics, calendar, and performance cockpit
│   │   ├── workout/             # AI generated workout plans
│   │   ├── coach/               # Real-Time AI Camera & Audio Coach workspace
│   │   ├── reports/             # Interactive biomechanical performance report
│   │   └── api/
│   │       └── gemini/
│   │           └── route.ts     # Gemini API proxy endpoint
│   ├── components/              # Shared high-fidelity components
│   │   ├── ui/                  # Sleek UI atoms (buttons, inputs, cards)
│   │   ├── AssessmentWizard.tsx # Multi-step onboarding
│   │   ├── PoseCamera.tsx       # Live canvas, webcam feed & voice coaching
│   │   └── PerformanceCharts.tsx# Recharts visual analytics
│   ├── hooks/                   # Custom business hooks
│   │   ├── useAudioCoach.ts     # Web Speech synthesis management
│   │   ├── useBiometrics.ts     # Joint coordinate calculations & exercises
│   │   └── useFirebase.ts       # Firebase client services
│   ├── lib/                     # Firebase & Gemini clients
│   │   ├── firebase.ts          # Firebase Configuration
│   │   └── sampleData.ts        # Dynamic defaults for fast local usage
│   └── styles/
│       └── globals.css          # Cyberpunk fitness custom design rules
├── tailwind.config.ts           # Neon theme color declarations
├── next.config.ts               # Next.js configurations
└── package.json
```

---

## Proposed Changes

We will build the codebase from scratch in the following logical sequence:

### Component 1: Core Framework Setup
1. **Initialize next-app**: Run interactive setup (TypeScript, App Router, Tailwind, `src/` directory).
2. **Configure Tailwind (`tailwind.config.ts`)**: Add Electric Blue (`#00E5FF`), Neon Cyan (`#00FFF0`), Obsidian Black (`#0A0A0B`), Cyber Pink (`#FF007A`) and smooth linear-gradient setups.
3. **Configure Globals CSS (`src/styles/globals.css`)**: Implement global glassmorphism styles, scrollbars, and premium gradients.

### Component 2: Client Libraries & Local Fallbacks
1. **Firebase Config (`src/lib/firebase.ts`)**: Initializes Firebase Auth and Firestore. Integrates transparent local storage mock fallbacks so that if Firebase credentials aren't set in `.env.local`, the user is logged in instantly under a simulated profile, preserving 100% functionality.
2. **Sample Workout & Biometrics Data (`src/lib/sampleData.ts`)**: Setup templates for injury scores, reps history, and diagnostic reports to enable instantaneous dashboard data rendering.

### Component 3: Landing Page & Authentication UI
1. **Landing Page (`src/app/page.tsx`)**: Highly stylized Obsidian landing page. Complete with dark futuristic sections (Hero, dynamic interactive pricing cards, high-fidelity feature lists, animated cards using Framer Motion).
2. **Auth Pages (`src/app/auth/page.tsx`)**: Responsive, highly modern glassmorphism login cards offering Email and Google login paths.

### Component 4: Dynamic Assessment Wizard & User Profile
1. **Assessment Wizard (`src/app/assessment/page.tsx` & `src/components/AssessmentWizard.tsx`)**: Multi-step user onboarding collecting: Age, weight, fitness goals, current activity levels, prior injuries, and squat/pushup threshold capabilities.
2. **Profile UI (`src/app/profile/page.tsx`)**: Management interface displaying active physical attributes, goal settings, and current posture scores.

### Component 5: AI Pose Camera Workspace (Webcam, MediaPipe, Audio Coach)
1. **Hooks (`src/hooks/useBiometrics.ts`)**: Core logic tracking angles, counting repetitions, checking form anomalies (valgus, sag, flare), and calculating stability/symmetry.
2. **Voice hook (`src/hooks/useAudioCoach.ts`)**: Manages synthesis triggers, prevents voice overlapping, and verbalizes motivational triggers.
3. **Camera Component (`src/components/PoseCamera.tsx`)**: Hooks into the user's camera, loads dynamic MediaPipe Pose scripts, draws skeleton paths on canvas, and overlays live form notifications.
4. **Coach Page (`src/app/coach/page.tsx`)**: Dynamic fitness studio. Select exercise type (Squat, Pushup, Plank, Lunge), toggle voice feedback, calibrate camera, and begin real-time training.

### Component 6: Dashboard & Reports Cockpit
1. **Dashboard (`src/app/dashboard/page.tsx` & `src/components/PerformanceCharts.tsx`)**: Features customized Recharts diagrams displaying Form Accuracy over time, weekly repetitions, interactive fitness progress widgets, and dynamic risk dials.
2. **Workout Generator (`src/app/workout/page.tsx`)**: Connects to the Gemini endpoint `/api/gemini` to read onboarding parameters and output structured weekly plans. Uses an elegant local fallback structure to generate top-tier routines if API keys are missing.
3. **Biomechanical Reports (`src/app/reports/page.tsx`)**: Renders strength breakdowns, injury predictors (Stability, Accuracy, Mobility scores mapped to Low/Medium/High risk scale), and customized actionable corrections.

---

## Verification Plan

### Automated Build Verification
1. **Dependency Analysis**: Ensure `@mediapipe/pose`, `framer-motion`, `recharts`, `lucide-react` are compiled with clean ESM exports.
2. **Compilation**: Run `npm run build` to verify type checking, lint configurations, and App Router static/dynamic code optimizations.

### Manual & Interactive Visual Verification
1. **Landing Page**: Verify custom linear gradients and framer-motion stagger animations.
2. **Firebase Auth Test**: Verify authentications. Test the transparent local mock session by visiting `/auth` and clicking the guest login link, which redirects immediately into the personal dashboard.
3. **AI Fitness Camera Test**: Navigate to `/coach`, select "Squats", calibrate the webcam feed, verify that MediaPipe loads successfully, observe skeleton overlay, check repetition counting when joints bend, and listen to text-to-speech coaching cues.
4. **AI Workout Generator**: Verify the `/api/gemini` route returns JSON responses, checking formatting consistency.
5. **Dashboard Analytics**: Check responsive layout sizes of Recharts charts on desktop and mobile sizes.
