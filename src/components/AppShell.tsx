"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CheckSquare,
  Film,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Users,
  X,
} from "lucide-react";
import { useSidelineReel } from "@/context/SidelineReelContext";
import { useToast } from "./ToastProvider";
import { SidelineReelLogo } from "./SidelineReelLogo";

const NAV_ITEMS = [
  {
    href: "/",
    label: "Coach Dashboard",
    icon: LayoutDashboard,
    match: (path: string) => path === "/",
  },
  {
    href: "/matches",
    label: "Match Highlights",
    icon: Film,
    match: (path: string) => path.startsWith("/matches"),
  },
  {
    href: "/review",
    label: "Highlight Review",
    icon: CheckSquare,
    match: (path: string) => path.startsWith("/review"),
  },
  {
    href: "/parent",
    label: "Parent View",
    icon: Users,
    match: (path: string) => path.startsWith("/parent"),
  },
];

function NavLinks({
  pendingClipsCount,
  approvedReelsCount,
  onNavigate,
}: {
  pendingClipsCount: number;
  approvedReelsCount: number;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  return (
    <>
      {NAV_ITEMS.map((item) => {
        const active = item.match(pathname);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all active:scale-[0.98] ${
              active
                ? "bg-gradient-to-r from-white/16 to-white/8 text-white shadow-sm ring-1 ring-white/20"
                : "text-slate-300 hover:bg-white/8 hover:text-white"
            }`}
          >
            <span className="flex items-center gap-3">
              <Icon
                className={`h-4 w-4 transition-colors ${
                  active
                    ? "text-emerald-400"
                    : "text-slate-400 group-hover:text-slate-200"
                }`}
              />
              {item.label}
            </span>
            {item.href === "/review" && pendingClipsCount > 0 && (
              <span className="rounded-full bg-amber-400/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300 ring-1 ring-amber-400/30">
                {pendingClipsCount}
              </span>
            )}
            {item.href === "/parent" && (
              <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30">
                {approvedReelsCount}
              </span>
            )}
          </Link>
        );
      })}
    </>
  );
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const { state, resetDemoData } = useSidelineReel();
  const { showToast } = useToast();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const pendingClipsCount = state.clips.filter(
    (c) => c.status === "pending"
  ).length;
  const approvedReelsCount = state.reels.filter(
    (r) => r.status === "approved"
  ).length;

  const handleReset = () => {
    resetDemoData();
    showToast({
      tone: "info",
      title: "Demo data reset",
      description: "Restored initial Dehradun United U14 sample clips and reels.",
    });
  };

  return (
    <div className="bg-sports-mesh min-h-screen text-slate-900 lg:flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:fixed lg:inset-y-0 lg:flex lg:w-64 lg:flex-col bg-gradient-to-b from-[#07142B] via-[#0B1F3A] to-[#08172E] text-white shadow-xl">
        <div className="flex h-16 items-center border-b border-white/10 px-5">
          <SidelineReelLogo variant="dark" />
        </div>

        <div className="border-b border-white/10 bg-white/[0.03] px-5 py-3.5">
          <div className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
            Active Club
          </div>
          <div className="mt-1 text-sm font-semibold text-white">
            {state.teamName}
          </div>
          <div className="text-xs text-slate-300/90">{state.coachName}</div>
        </div>

        <nav className="flex-1 space-y-1.5 px-3 py-5" aria-label="Primary">
          <Suspense fallback={null}>
            <NavLinks
              pendingClipsCount={pendingClipsCount}
              approvedReelsCount={approvedReelsCount}
            />
          </Suspense>
        </nav>

        <div className="space-y-3 border-t border-white/10 p-4">
          <div className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-xs text-slate-300">
            <div className="font-semibold text-white">Demonstration Data</div>
            <p className="mt-1 leading-relaxed text-slate-300/85">
              AI highlight detection and video playback are simulated for this MVP review workflow.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white active:scale-[0.98]"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo Data
          </button>
        </div>
      </aside>

      {/* Main Content Wrapper */}
      <div className="flex flex-1 flex-col lg:pl-64">
        {/* Glassmorphic Top Header */}
        <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
          <div className="flex h-14 items-center justify-between px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 lg:hidden"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? (
                  <X className="h-5 w-5" />
                ) : (
                  <Menu className="h-5 w-5" />
                )}
              </button>
              <div className="lg:hidden">
                <SidelineReelLogo variant="light" compact />
              </div>
              <span className="hidden text-xs font-medium text-slate-500 sm:inline">
                {state.teamName} • Youth Match Highlight Verification
              </span>
            </div>

            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-slate-100/80 px-2.5 py-1 text-[11px] font-medium text-slate-600">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Simulated AI Demo
              </span>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-50 active:scale-[0.98] lg:hidden"
                title="Reset Demo Data"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Mobile Navigation Drawer */}
          {mobileMenuOpen && (
            <nav
              className="border-t border-slate-200 bg-[#0B1F3A] px-3 py-3 text-white lg:hidden"
              aria-label="Mobile"
            >
              <div className="space-y-1">
                <Suspense fallback={null}>
                  <NavLinks
                    pendingClipsCount={pendingClipsCount}
                    approvedReelsCount={approvedReelsCount}
                    onNavigate={() => setMobileMenuOpen(false)}
                  />
                </Suspense>
              </div>
            </nav>
          )}
        </header>

        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-6xl">{children}</div>
        </main>
      </div>
    </div>
  );
}
