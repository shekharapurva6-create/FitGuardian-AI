import type { Metadata } from "next";
import { Space_Grotesk, Inter } from "next/font/google";
import { AuthProvider } from "@/context/AuthContext";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "FitGuardian AI - Your AI Personal Trainer & Injury Prevention Coach",
  description: "Real-time webcam pose estimation analyzes your exercise biomechanics to prevent injury, count repetitions, and provide live, personalized voice coaching corrections.",
  keywords: ["AI Fitness", "Injury Prevention", "Personal Trainer", "Pose Estimation", "Workout Coach", "NextJS Fitness App", "Real-Time Biomechanics"],
  authors: [{ name: "FitGuardian AI Team" }],
  openGraph: {
    title: "FitGuardian AI - Your AI Personal Trainer & Injury Prevention Coach",
    description: "Get real-time biomechanical exercise feedback through your webcam. Train safer, count reps, and elevate your form.",
    type: "website",
    locale: "en_US",
  }
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth">
      <body
        className={`${spaceGrotesk.variable} ${inter.variable} font-sans bg-obsidian text-white antialiased`}
      >
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
