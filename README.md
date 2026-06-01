# FITGUARDIAN AI
### *"Your AI Personal Trainer and Injury Prevention Coach"*

FitGuardian AI is a production-ready, real-time AI fitness coaching and injury prevention platform. It uses client-side MediaPipe Pose computer vision to track skeletal tracking points in real time, calculates joint vector angles to count exercise repetitions, speaks corrective posture feedback using the Web Speech API, and generates personalized, injury-adapted weekly routines using Google's Gemini API.

---

## 🚀 Key Features

1. **Premium Modern UI**: Sleek, immersive dark theme modeled after Tesla, Whoop, and Nike. Features high-performance glassmorphism and smooth, hardware-accelerated Framer Motion animations.
2. **AI Biomechanical Camera**: Zero wearables or external sensors. Accesses any device camera client-side to track 33 key skeletal landmarks at 30-60 FPS.
3. **Form Correction Engine**: Deep mathematical evaluation of joint angles to flag valgus knee tracking, rounded spines, and hip sags in real time.
4. **Natural Audio Coach**: Implements Web Speech API synthesis to speak instant corrective feedback ("tuck your elbows", "engage your core") without interrupting your training rhythm.
5. **Dynamic Workout Builder**: Leverages the Gemini API (`gemini-2.5-flash`) to generate structured weekly workout plans that adapt to physical constraints and historical joint scores.
6. **Analytics Cockpit Dashboard**: Features interactive Recharts trend timelines showing form gains, repetition volumes, and dynamic orthopedic injury risk dial indicators.
7. **Offline Sandboxed Sandbox**: Auto-detects configuration limits. If Firebase or Gemini environment variables are missing, the application automatically mounts high-fidelity LocalStorage mocks—enabling immediate, 100% operational demonstrations out-of-the-box.

---

## 🛠️ Tech Stack & Architecture

- **Framework**: Next.js 15 (App Router, React 19)
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4 + Global Linear-Gradients & Glassmorphism classes
- **Animations**: Framer Motion
- **Skeletal Tracking**: MediaPipe Pose (`https://cdn.jsdelivr.net/npm/@mediapipe/pose`) loaded client-side via asynchronous script injection (zero server-side hydration mismatches)
- **AI Processing**: Google Gemini API via Secure Route Proxy
- **Database / Auth**: Firebase SDK (Auth, Firestore) + LocalStorage Mock Fallbacks
- **Data Visualizations**: Recharts Area & Bar Graphs

---

## 📐 Biomechanical Joint Angle Mathematics

Joint vector angles are computed in 2D Euclidean coordinate space. For three connected landmarks $A$, $B$, and $C$, with $B$ acting as the joint vertex (hinge):

We extract vectors:
$$\vec{u} = A - B \quad \text{and} \quad \vec{v} = C - B$$

The internal angle in degrees is calculated using the dot product and magnitude relations:
$$\theta = \arccos\left(\frac{u_x v_x + u_y v_y}{\sqrt{u_x^2 + u_y^2} \sqrt{v_x^2 + v_y^2}}\right) \times \frac{180}{\pi}$$

### Active Form Deflection Thresholds:
- **Squats (Knee Hinge)**: Peak flexion down threshold is $< 100^\circ$. If deep squat bottom averages $> 115^\circ$, "Shallow depth" alert triggers.
- **Knee Valgus (Lateral Knee Tracking)**: Evaluates horizontal spacing of knees vs ankles. If knee lateral width caves under $85\%$ of hip width, "Knees caving" warning triggers.
- **Pushups (Elbow Hinge)**: Extension down threshold is $< 95^\circ$.
- **Hip Spine Sag**: Evaluates the hip angle alignment against shoulders and ankles. If the hip angle drops below $160^\circ$ relative to the spinal line, "Hips sagging" warning triggers.

---

## 📦 Local Installation & Setup

### Prerequisites
Ensure you have [Node.js](https://nodejs.org/) (v18.0.0 or higher) installed.

### 1. Clone & Bootstrap Dependencies
Run these commands in your shell to fetch all required libraries:
```bash
# Navigate to project directory
cd "FitGuardian AI"

# Install core packages (Framer Motion, Recharts, Lucide, Firebase)
npm install --legacy-peer-deps
```

### 2. Configure Environment Keys
To enable cloud services (live Google Auth and live Gemini AI generation), copy `.env.example` to `.env.local`:
```bash
cp .env.example .env.local
```
Open `.env.local` and populate these keys:
- **`NEXT_PUBLIC_FIREBASE_API_KEY`**: Obtain from Firebase Console -> Project Settings -> General -> Your Apps.
- **`GEMINI_API_KEY`**: Obtain from [Google AI Studio](https://aistudio.google.com/).

*Note: If these keys are left empty, the application will automatically activate **Sandbox Guest mode**, enabling 100% client-side operation with no configuration required!*

### 3. Run Development Server
Boot up the high-speed Next.js development server:
```bash
npm run dev
```
Open your browser and navigate to: **[http://localhost:3000](http://localhost:3000)**.

---

## 🚀 Production Deployment Instructions

### Option A: Vercel (Recommended)
Vercel is the native hosting platform for Next.js, supporting optimized serverless routes for the Gemini API proxy.

1. Install Vercel CLI globally (optional) or use Vercel Web Console:
   - Log into [Vercel](https://vercel.com).
   - Click **Add New...** -> **Project**.
   - Select your cloned FitGuardian AI GitHub repository.
2. Configure **Environment Variables** in Vercel settings before deploying:
   - Add `GEMINI_API_KEY` with your Google AI Studio token.
   - Add all Firebase `NEXT_PUBLIC_` keys.
3. Click **Deploy**. Vercel will automatically build and provision edge routes in under 60 seconds!

### Option B: GitHub Pages & Static Exports
Because FitGuardian AI features high-level WASM skeletal models and client-side processing, you can deploy it to standard static hosting environments:
1. Update `next.config.ts` to enable static exports:
   ```typescript
   // next.config.ts
   import type { NextConfig } from "next";
   const nextConfig: NextConfig = {
     output: 'export', // Enables static HTML/JS/CSS exports
     images: { unoptimized: true }
   };
   export default nextConfig;
   ```
2. Build the project:
   ```bash
   npm run build
   ```
   *This outputs a pre-rendered static package inside the `/out` directory, which can be dragged and dropped into GitHub Pages, Netlify, or AWS S3 instantly!*

---

## 🔒 Security & Camera Privacy Compliance
FitGuardian AI was designed with bank-grade privacy compliance:
- **Zero Video Streaming**: Camera feeds are processed entirely client-side inside WebAssembly threads. Video frames are **never** transmitted, stored, or processed on external servers.
- **Data Sandboxing**: Biometric joint results and training history are stored strictly within the user's localized browser storage or encrypted cloud Firestore collections depending on active configuration states.
