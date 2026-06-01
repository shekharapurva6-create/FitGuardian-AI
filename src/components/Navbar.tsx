"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { Shield, Menu, X, LogOut, LayoutDashboard, Camera, BookOpen, BarChart3, User } from "lucide-react";

export const Navbar: React.FC = () => {
  const { user, logOut } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => pathname === path;

  const authLinks = [
    { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
    { name: "AI Camera", href: "/coach", icon: Camera },
    { name: "AI Workouts", href: "/workout", icon: BookOpen },
    { name: "Bio Reports", href: "/reports", icon: BarChart3 },
    { name: "Profile", href: "/profile", icon: User },
  ];

  const publicLinks = [
    { name: "Features", href: "/#features" },
    { name: "How It Works", href: "/#how-it-works" },
    { name: "Pricing", href: "/#pricing" },
  ];

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/5 bg-obsidian/75 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">
        {/* Brand Logo */}
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-cyber shadow-lg group-hover:scale-105 transition-transform duration-300">
            <Shield className="h-5.5 w-5.5 text-white" />
          </div>
          <span className="font-space text-xl font-bold tracking-tight text-white">
            FITGUARDIAN <span className="text-electric-blue text-glow-blue">AI</span>
          </span>
        </Link>

        {/* Desktop Navigation */}
        <nav className="hidden md:flex items-center gap-1.5">
          {user ? (
            // Authenticated Navigation
            <>
              {authLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 ${
                      isActive(link.href)
                        ? "bg-white/5 text-electric-blue border-b-2 border-electric-blue/70"
                        : "text-zinc-400 hover:text-white hover:bg-white/3"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {link.name}
                  </Link>
                );
              })}
            </>
          ) : (
            // Public Navigation
            <>
              {publicLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="px-4 py-2 text-sm font-medium text-zinc-400 hover:text-white transition-colors duration-300"
                >
                  {link.name}
                </Link>
              ))}
            </>
          )}
        </nav>

        {/* Action Buttons */}
        <div className="hidden md:flex items-center gap-4">
          {user ? (
            <button
              onClick={logOut}
              className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-zinc-400 hover:bg-white/5 hover:text-white transition-all duration-300 cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          ) : (
            <>
              <Link
                href="/auth?mode=login"
                className="text-sm font-medium text-zinc-300 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/auth?mode=register"
                className="relative rounded-lg bg-white px-5 py-2.5 text-sm font-bold text-obsidian shadow-md hover:bg-zinc-100 hover:scale-[1.02] active:scale-[0.98] transition-all duration-300"
              >
                Start Training
              </Link>
            </>
          )}
        </div>

        {/* Mobile Menu Trigger */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 text-zinc-400 hover:text-white md:hidden cursor-pointer"
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-white/5 bg-obsidian px-6 py-6 animate-fadeIn">
          <nav className="flex flex-col gap-4">
            {user ? (
              <>
                {authLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium transition-all ${
                        isActive(link.href)
                          ? "bg-white/5 text-electric-blue border-l-4 border-electric-blue"
                          : "text-zinc-400 hover:text-white hover:bg-white/3"
                      }`}
                    >
                      <Icon className="h-5 w-5" />
                      {link.name}
                    </Link>
                  );
                })}
                <hr className="my-2 border-white/5" />
                <button
                  onClick={() => {
                    setMobileMenuOpen(false);
                    logOut();
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-lg text-base font-medium text-red-400 hover:bg-red-950/20 transition-all cursor-pointer"
                >
                  <LogOut className="h-5 w-5" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                {publicLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="px-4 py-3 text-base font-medium text-zinc-400 hover:text-white hover:bg-white/3 rounded-lg transition-all"
                  >
                    {link.name}
                  </Link>
                ))}
                <hr className="my-2 border-white/5" />
                <Link
                  href="/auth?mode=login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="px-4 py-3 text-base font-medium text-zinc-300 hover:text-white transition-all"
                >
                  Sign In
                </Link>
                <Link
                  href="/auth?mode=register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="mx-4 mt-2 text-center rounded-lg bg-white py-3 text-base font-bold text-obsidian shadow-md hover:bg-zinc-100 transition-all"
                >
                  Start Training
                </Link>
              </>
            )}
          </nav>
        </div>
      )}
    </header>
  );
};
