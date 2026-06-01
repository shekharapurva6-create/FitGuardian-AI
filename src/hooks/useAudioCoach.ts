"use client";

import { useRef, useCallback } from "react";

export const useAudioCoach = () => {
  const lastSpokenTime = useRef<number>(0);
  const speechQueue = useRef<string[]>([]);
  const isSpeaking = useRef<boolean>(false);

  const speak = useCallback((text: string, force = false, throttleMs = 3000) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;

    const now = Date.now();
    
    // Prevent spamming verbal cues
    if (!force && now - lastSpokenTime.current < throttleMs) {
      return;
    }

    // Cancel current speaking if forced
    if (force) {
      window.speechSynthesis.cancel();
      isSpeaking.current = false;
    }

    if (window.speechSynthesis.speaking) {
      if (!force) return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configure voice properties for a premium professional robotic coach voice
    utterance.rate = 1.05; // Slightly fast to keep pace
    utterance.pitch = 0.95; // Slightly deeper, authoritative
    
    // Find a premium English voice if available
    const voices = window.speechSynthesis.getVoices();
    const englishVoice = voices.find(
      (v) => v.lang.includes("en-US") && v.name.toLowerCase().includes("google")
    ) || voices.find(
      (v) => v.lang.includes("en")
    );

    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onstart = () => {
      isSpeaking.current = true;
    };

    utterance.onend = () => {
      isSpeaking.current = false;
      lastSpokenTime.current = Date.now();
    };

    utterance.onerror = (e) => {
      console.warn("Speech synthesis encountered an error:", e);
      isSpeaking.current = false;
    };

    window.speechSynthesis.speak(utterance);
    lastSpokenTime.current = now;
  }, []);

  const stopSpeaking = useCallback(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    isSpeaking.current = false;
  }, []);

  return { speak, stopSpeaking };
};
