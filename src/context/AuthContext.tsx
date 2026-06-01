"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { 
  subscribeToAuth, 
  signInWithEmail, 
  signUpWithEmail, 
  signInWithGoogle, 
  logout as fbLogout,
  getProfile,
  saveProfile,
  getAssessment,
  saveAssessment,
  isMocked
} from "@/lib/firebase";

interface AuthContextType {
  user: any;
  profile: any;
  assessment: any;
  loading: boolean;
  loginWithEmail: (e: string, p: string) => Promise<void>;
  registerWithEmail: (e: string, p: string) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  logOut: () => Promise<void>;
  updateProfile: (data: any) => Promise<void>;
  updateAssessment: (data: any) => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<any>(null);
  const [profile, setProfile] = useState<any>(null);
  const [assessment, setAssessment] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchUserData = async (currentUser: any) => {
    if (currentUser) {
      try {
        const prof = await getProfile(currentUser.uid);
        const assess = await getAssessment(currentUser.uid);
        setProfile(prof);
        setAssessment(assess);
      } catch (err) {
        console.error("Failed to load firestore user payload:", err);
      }
    } else {
      setProfile(null);
      setAssessment(null);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeToAuth(async (currentUser: any) => {
      setUser(currentUser);
      if (currentUser) {
        await fetchUserData(currentUser);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const loginWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await signInWithEmail(email, pass);
      setUser(res.user);
      await fetchUserData(res.user);
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.message || "Failed to log in.");
    } finally {
      setLoading(false);
    }
  };

  const registerWithEmail = async (email: string, pass: string) => {
    setLoading(true);
    try {
      const res = await signUpWithEmail(email, pass);
      setUser(res.user);
      await fetchUserData(res.user);
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.message || "Failed to register.");
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const res = await signInWithGoogle();
      setUser(res.user);
      await fetchUserData(res.user);
    } catch (err: any) {
      setLoading(false);
      throw new Error(err.message || "Google Sign-In failed.");
    } finally {
      setLoading(false);
    }
  };

  const logOut = async () => {
    setLoading(true);
    try {
      await fbLogout();
      setUser(null);
      setProfile(null);
      setAssessment(null);
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      setLoading(false);
    }
  };

  const updateProfile = async (data: any) => {
    if (!user) return;
    try {
      await saveProfile(user.uid, data);
      setProfile((prev: any) => ({ ...prev, ...data }));
    } catch (err) {
      console.error("Failed to update profile:", err);
      throw err;
    }
  };

  const updateAssessment = async (data: any) => {
    if (!user) return;
    try {
      await saveAssessment(user.uid, data);
      setAssessment((prev: any) => ({ ...prev, ...data }));
    } catch (err) {
      console.error("Failed to update assessment:", err);
      throw err;
    }
  };

  const refreshUserData = async () => {
    if (user) {
      await fetchUserData(user);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      assessment,
      loading,
      loginWithEmail,
      registerWithEmail,
      loginWithGoogle,
      logOut,
      updateProfile,
      updateAssessment,
      refreshUserData
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used inside an AuthProvider");
  }
  return context;
};
