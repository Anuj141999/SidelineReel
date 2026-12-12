"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  MapPin,
  Play,
  Sparkles,
  Trophy,
  Users,
} from "lucide-react";
import { useSidelineReel } from "@/context/SidelineReelContext";
import { ReelStatusBadge } from "@/components/StatusBadge";
import { AnimatedNumber } from "@/components/AnimatedNumber";

export default function CoachDashboardPage() {
  const { state, getClipsForReel, getReel } = useSidelineReel();

  const activeClips = state.clips.filter((c) => c.status !== "removed");
  const pendingClips = state.clips.filter((c) => c.status === "pending");
  const approvedReels = state.reels.filter((r) => r.status === "approved");
  const primaryMatch = state.matches[0];

  return (
    <div className="space-y-7">
      {/* 1. Dashboard Hero with Stadium Background, Dark Navy Overlays & Atmospheric Lighting */}
      <section className="relative overflow-hidden rounded-2xl bg-[#07142B] p-6 text-white shadow-2xl sm:p-8 lg:p-10">
        {/* Stadium Background Image */}
        <img
          src="/images/stadium-hero.svg"
          alt="Floodlit football stadium pitch (demonstration visual)"
          className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center opacity-75"
        />
        {/* Dark Navy Gradient Overlays */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#040B1A]/95 via-[#0B1F3A]/82 to-[#07142B]/65"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#040B1A]/90 via-transparent to-[#040B1A]/40"
        />
        {/* Subtle Atmospheric Animated Lighting */}
        <div
          aria-hidden="true"
          className="animate-pulse-ambient pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-emerald-400/18 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="animate-pulse-ambient pointer-events-none absolute -bottom-24 left-1/4 h-72 w-72 rounded-full bg-sky-400/18 blur-3xl"
        />
        {/* Floating Decorative Geometric Ring */}
        <div
          aria-hidden="true"
          className="animate-float-slow pointer-events-none absolute right-1/3 top-8 hidden h-16 w-16 rounded-full border border-emerald-400/20 bg-emerald-400/5 backdrop-blur-xs lg:block"
        />

        <div className="relative z-10 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          {/* Left Hero Copy */}
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3.5 py-1 text-xs font-semibold text-emerald-300 backdrop-blur-md">
              <Trophy className="h-3.5 w-3.5" />
              <span>{state.teamName}</span>
              <span className="text-white/40">•</span>
              <span className="text-slate-200">Coach Studio</span>
            </div>

            <div>
              <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl lg:text-[42px] lg:leading-[1.12]">
                Every Moment Matters.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-slate-200/90 sm:text-base">
                Review the action. Celebrate every player. Share the moments that matter.
              </p>
            </div>

            {primaryMatch && (
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  href={`/matches/${primaryMatch.id}`}
                  className="btn-primary inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-bold text-[#041022] shadow-lg shadow-emerald-500/20 hover:bg-emerald-400"
                >
                  <Film className="h-4 w-4" />
                  Open Match Highlights
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/review"
                  className="btn-secondary inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-md hover:bg-white/20"
                >
                  Review &amp; Approve Reels
                </Link>
              </div>
            )}
          </div>

          {/* Right: 3D Perspective Featured Match Card */}
          {primaryMatch && (
            <div className="perspective-1000 lg:col-span-5">
              <div className="hero-tilt-card relative overflow-hidden rounded-2xl border border-white/20 bg-slate-950/85 backdrop-blur-md">
                <div className="relative h-40 w-full overflow-hidden">
                  <img
                    src={primaryMatch.coverImageUrl}
                    alt={`${primaryMatch.homeTeam} vs ${primaryMatch.awayTeam} action visual`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-slate-950/40" />

                  <div className="animate-float-slow absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-slate-950/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                    <Sparkles className="h-3 w-3" />
                    Latest Match • {primaryMatch.matchday}
                  </div>

                  <Link
                    href={`/matches/${primaryMatch.id}`}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-lg bg-white px-3 py-1.5 text-[11px] font-bold text-[#0B1F3A] shadow-md transition hover:bg-slate-100"
                  >
                    <Play className="h-3 w-3 fill-[#0B1F3A]" />
                    Watch Clips
                  </Link>
                </div>

                <div className="p-4">
                  <div className="text-[11px] font-medium text-slate-400">
                    {primaryMatch.competition}
                  </div>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold text-white">
                      {primaryMatch.homeTeam}
                    </span>
                    <span className="rounded-lg bg-emerald-500/15 px-2.5 py-1 font-mono text-sm font-bold text-emerald-300 ring-1 ring-emerald-400/30">
                      {primaryMatch.homeScore} - {primaryMatch.awayScore}
                    </span>
                    <span className="text-right text-sm font-semibold text-slate-200">
                      {primaryMatch.awayTeam}
                    </span>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-2.5 text-[11px] text-slate-300">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3 text-slate-400" />
                      {primaryMatch.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-slate-400" />
                      {primaryMatch.venue}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* KPI Metrics with Animated Numbers & Icon Microinteractions */}
      <section
        aria-label="Team highlight summary"
        className="grid grid-cols-1 gap-4 sm:grid-cols-3"
      >
        <div className="card-3d group rounded-2xl border border-slate-200/80 bg-gradient-to-br from-white to-slate-50/90 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Generated Clips
            </span>
            <div className="rounded-xl bg-[#0B1F3A]/8 p-2.5 text-[#0B1F3A] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <Film className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            <AnimatedNumber value={activeClips.length} />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Simulated AI detections across {state.matches.length} matches
          </p>
        </div>

        <div className="card-3d group rounded-2xl border border-amber-200/70 bg-gradient-to-br from-white to-amber-50/40 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Pending Reviews
            </span>
            <div className="rounded-xl bg-amber-100/80 p-2.5 text-amber-700 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <Clock className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-amber-700 sm:text-4xl">
            <AnimatedNumber value={pendingClips.length} />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            {pendingClips.length === 0
              ? "All active clips have been verified"
              : "Clips awaiting coach verification"}
          </p>
        </div>

        <div className="card-3d group rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-white to-emerald-50/40 p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Approved Reels
            </span>
            <div className="rounded-xl bg-emerald-100/80 p-2.5 text-emerald-700 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3">
              <CheckCircle2 className="h-4 w-4" />
            </div>
          </div>
          <div className="mt-3 text-3xl font-bold tracking-tight text-emerald-700 sm:text-4xl">
            <AnimatedNumber value={approvedReels.length} />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Published and visible in Parent View
          </p>
        </div>
      </section>

      {/* 2. Layered 3D Match Cards with Football Photography & Overlays */}
      <section className="space-y-4">
        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-900">
              Recent Matches
            </h2>
            <p className="text-xs text-slate-500">
              Select a match to inspect AI-generated clips and verify player assignments.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 self-start rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-500">
            <Sparkles className="h-3.5 w-3.5 text-[#0B1F3A]" />
            Demonstration Match Visuals
          </span>
        </div>

        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {state.matches.map((match) => {
            const matchClips = state.clips.filter(
              (c) => c.matchId === match.id && c.status !== "removed"
            );
            const matchPending = matchClips.filter(
              (c) => c.status === "pending"
            ).length;
            const matchApprovedReels = state.reels.filter(
              (r) => r.matchId === match.id && r.status === "approved"
            ).length;

            return (
              <article
                key={match.id}
                className="card-3d group overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
              >
                {/* Football Match Cover Image with Dark Navy Overlay */}
                <div className="relative h-48 w-full overflow-hidden bg-[#07142B]">
                  <img
                    src={match.coverImageUrl}
                    alt={`${match.homeTeam} vs ${match.awayTeam} match highlight cover`}
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#040B1A] via-[#0B1F3A]/55 to-[#040B1A]/30" />

                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-4">
                    <span className="rounded-lg bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-slate-200 ring-1 ring-white/15 backdrop-blur-md">
                      {match.competition}
                    </span>
                    <span className="rounded-full border border-emerald-400/30 bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                      {match.processingStatus}
                    </span>
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                    <div className="flex items-center justify-between gap-3">
                      <div className="text-base font-bold sm:text-lg">
                        {match.homeTeam}
                      </div>
                      <div className="shrink-0 rounded-xl bg-white/15 px-3 py-1 font-mono text-base font-bold text-emerald-300 ring-1 ring-white/20 backdrop-blur-md">
                        {match.homeScore} - {match.awayScore}
                      </div>
                      <div className="text-right text-base font-bold text-slate-200 sm:text-lg">
                        {match.awayTeam}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Match Metadata & Actions */}
                <div className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center">
                  <div className="space-y-1.5 text-xs text-slate-600">
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="inline-flex items-center gap-1 font-medium text-slate-800">
                        <Calendar className="h-3.5 w-3.5 text-slate-400" />
                        {match.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-slate-400" />
                        {match.venue}
                      </span>
                    </div>
                    <div className="text-slate-500">
                      <strong className="font-semibold text-slate-800">
                        {matchClips.length} clips
                      </strong>{" "}
                      • {matchPending} pending review • {matchApprovedReels} reels approved
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link
                      href={`/matches/${match.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-[#132f57] active:scale-[0.98]"
                    >
                      Open Match Highlights
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                    <Link
                      href={`/review?match=${match.id}`}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
                    >
                      Review
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* 3. Player Profile Cards with Avatars, Approved Highlights Count & Football Details */}
      {primaryMatch && (
        <section className="card-3d overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/60 px-6 py-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Squad Profiles &amp; {primaryMatch.matchday} Reel Readiness
              </h2>
              <p className="text-xs text-slate-500">
                Parents only see reels once you approve them in Highlight Review.
              </p>
            </div>
            <Link
              href="/parent"
              className="hidden items-center gap-1.5 text-xs font-semibold text-[#0B1F3A] hover:underline sm:inline-flex"
            >
              <Users className="h-3.5 w-3.5" />
              Preview Parent View
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-5 p-6 md:grid-cols-3">
            {state.players.map((player) => {
              const clips = getClipsForReel(primaryMatch.id, player.id);
              const reel = getReel(primaryMatch.id, player.id);
              const reviewedCount = clips.filter(
                (c) => c.status === "reviewed"
              ).length;

              // Total approved highlights across all approved reels for this player
              const approvedMatchIds = new Set(
                state.reels
                  .filter(
                    (r) => r.playerId === player.id && r.status === "approved"
                  )
                  .map((r) => r.matchId)
              );
              const approvedHighlightsCount = state.clips.filter(
                (c) =>
                  c.playerId === player.id &&
                  c.status !== "removed" &&
                  approvedMatchIds.has(c.matchId)
              ).length;

              return (
                <div
                  key={player.id}
                  className="card-3d flex flex-col justify-between rounded-2xl border border-slate-200 bg-gradient-to-b from-white to-slate-50/80 p-5"
                >
                  <div>
                    <div className="flex items-center gap-3.5">
                      <img
                        src={player.avatarUrl}
                        alt={`${player.name} profile avatar`}
                        className="h-14 w-14 shrink-0 rounded-2xl border border-slate-200 object-cover shadow-sm"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="rounded bg-[#0B1F3A] px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                            #{player.jerseyNumber}
                          </span>
                          <span className="truncate text-sm font-bold text-slate-900">
                            {player.name}
                          </span>
                        </div>
                        <div className="mt-0.5 text-xs font-medium text-slate-500">
                          {player.position}
                        </div>
                        <div className="mt-1 text-[11px] font-semibold text-emerald-700">
                          {approvedHighlightsCount} approved{" "}
                          {approvedHighlightsCount === 1
                            ? "highlight"
                            : "highlights"}
                        </div>
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-100/80 px-3 py-2 text-xs text-slate-600">
                      <span className="font-medium text-slate-800">
                        {primaryMatch.matchday}: {clips.length} clips
                      </span>
                      <span>
                        {reviewedCount}/{clips.length} reviewed
                      </span>
                    </div>

                    <div className="mt-3">
                      <ReelStatusBadge
                        status={reel?.status ?? "pending_review"}
                      />
                    </div>
                  </div>

                  <Link
                    href={`/review?match=${primaryMatch.id}&player=${player.id}`}
                    className="mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 active:scale-[0.98]"
                  >
                    {reel?.status === "approved"
                      ? "Inspect Approved Reel"
                      : "Review & Approve Reel"}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
