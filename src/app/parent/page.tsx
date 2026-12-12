"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Award,
  Calendar,
  CheckCircle2,
  Clock,
  Film,
  Lock,
  MapPin,
  Play,
  Sparkles,
} from "lucide-react";
import { useSidelineReel } from "@/context/SidelineReelContext";
import { SimulatedPitchPlayer } from "@/components/SimulatedPitchPlayer";

function ParentViewContent() {
  const searchParams = useSearchParams();
  const { state, getClipsForReel } = useSidelineReel();

  const initialPlayerId =
    searchParams.get("player") ?? state.players[0]?.id ?? "";
  const [selectedPlayerId, setSelectedPlayerId] = useState(initialPlayerId);
  const [selectedClipByReel, setSelectedClipByReel] = useState<
    Record<string, string>
  >({});

  const activePlayer =
    state.players.find((p) => p.id === selectedPlayerId) ?? state.players[0];

  // CRITICAL PRODUCT RULE: Only approved reels are visible to parents.
  const approvedReels = useMemo(() => {
    if (!activePlayer) return [];
    return state.reels.filter(
      (reel) =>
        reel.playerId === activePlayer.id && reel.status === "approved"
    );
  }, [state.reels, activePlayer]);

  return (
    <div className="space-y-6">
      {/* Celebratory Navy Welcome & 3D Player Profile Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#07142B] via-[#0B1F3A] to-[#132F57] p-6 text-white shadow-xl sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="space-y-2.5">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-sm">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Family Portal • Approved Reels Only
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Welcome, {activePlayer?.parentName}
            </h1>
            <p className="max-w-xl text-sm text-slate-300">
              Here are {activePlayer?.name}&apos;s coach-verified match highlights and weekly recaps for{" "}
              <span className="font-semibold text-white">{state.teamName}</span>.
            </p>
          </div>

          {/* 3D Player Profile Card + Child Switcher */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            {activePlayer && (
              <div className="flex items-center gap-3.5 rounded-2xl border border-white/15 bg-white/10 px-4 py-3 backdrop-blur-md">
                <img
                  src={activePlayer.avatarUrl}
                  alt={`${activePlayer.name} avatar`}
                  className="h-12 w-12 shrink-0 rounded-xl border border-emerald-400/40 object-cover shadow-md"
                />
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="rounded bg-emerald-500/20 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-300">
                      #{activePlayer.jerseyNumber}
                    </span>
                    <span className="text-sm font-bold text-white">
                      {activePlayer.name}
                    </span>
                  </div>
                  <div className="text-xs text-slate-300">
                    {activePlayer.position}
                  </div>
                  <div className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-300">
                    <Award className="h-3 w-3" />
                    {approvedReels.length}{" "}
                    {approvedReels.length === 1 ? "published reel" : "published reels"}
                  </div>
                </div>
              </div>
            )}

            <label className="flex flex-col gap-1 text-[11px] font-semibold uppercase tracking-wider text-slate-300">
              Child Account (Demo)
              <select
                value={activePlayer?.id ?? ""}
                onChange={(e) => setSelectedPlayerId(e.target.value)}
                className="rounded-xl border border-white/20 bg-slate-950/70 px-3.5 py-2.5 text-xs font-semibold text-white backdrop-blur-md focus:border-emerald-400 focus:outline-none"
              >
                {state.players.map((p) => (
                  <option key={p.id} value={p.id} className="bg-slate-900 text-white">
                    {p.name} (#{p.jerseyNumber}) — {p.parentName}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>
      </section>

      {/* Approved Reels List or Empty State */}
      {approvedReels.length === 0 ? (
        <div className="card-3d rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Lock className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            No approved highlight reels published yet for {activePlayer?.name}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-slate-500">
            Coaches review and verify AI-generated clips before sharing them with families. Once {state.coachName} approves {activePlayer?.name}&apos;s reel, it will appear here automatically.
          </p>
          <Link
            href={`/review?player=${activePlayer?.id ?? ""}`}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-[#0B1F3A] px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#132f57] active:scale-[0.98]"
          >
            Switch to Coach Highlight Review
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {approvedReels.map((reel) => {
            const match = state.matches.find((m) => m.id === reel.matchId);
            const clips = getClipsForReel(reel.matchId, reel.playerId);
            if (!match || clips.length === 0) return null;

            const activeClipId =
              selectedClipByReel[reel.id] ?? clips[0]?.id ?? "";
            const activeClip =
              clips.find((c) => c.id === activeClipId) ?? clips[0];
            const totalDuration = clips.reduce(
              (acc, c) => acc + c.durationSeconds,
              0
            );

            return (
              <section
                key={reel.id}
                className="card-3d overflow-hidden rounded-2xl border border-slate-200/90 bg-white"
              >
                {/* Match & Weekly Recap Header */}
                <div className="border-b border-slate-200/80 bg-gradient-to-r from-slate-50 to-white px-6 py-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-[#0B1F3A] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                          {match.matchday} Recap
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          Verified by {reel.approvedBy ?? state.coachName}
                        </span>
                      </div>
                      <h2 className="mt-2 text-lg font-bold text-slate-900">
                        {match.homeTeam} {match.homeScore} - {match.awayScore}{" "}
                        {match.awayTeam}
                      </h2>
                      <div className="mt-1.5 flex flex-wrap items-center gap-4 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          Match Date: {match.date}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5" />
                          {match.venue}
                        </span>
                        <span className="inline-flex items-center gap-1 font-medium text-slate-700">
                          <Film className="h-3.5 w-3.5" />
                          {clips.length} highlights ({totalDuration}s total)
                        </span>
                      </div>
                    </div>

                    {reel.approvedAt && (
                      <div className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-500">
                        Published {reel.approvedAt}
                      </div>
                    )}
                  </div>

                  {/* Weekly Coach Recap Note */}
                  <div className="mt-4 rounded-xl border border-blue-100 bg-blue-50/50 px-4 py-3 text-xs leading-relaxed text-slate-700">
                    <span className="font-semibold text-[#0B1F3A]">
                      Coach Weekly Recap:{" "}
                    </span>
                    {reel.weeklyRecapSummary}
                  </div>
                </div>

                {/* Video Playback + Clip Playlist */}
                <div className="grid grid-cols-1 gap-6 p-6 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    {activeClip && (
                      <SimulatedPitchPlayer
                        clip={activeClip}
                        player={activePlayer}
                      />
                    )}
                  </div>

                  <div className="flex flex-col justify-between lg:col-span-5">
                    <div>
                      <div className="flex items-center justify-between">
                        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                          Included Highlights ({clips.length})
                        </h3>
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Sparkles className="h-3 w-3" />
                          Simulated Playback
                        </span>
                      </div>

                      <div className="mt-3 space-y-2.5">
                        {clips.map((clip, idx) => {
                          const isSelected = activeClip?.id === clip.id;
                          return (
                            <button
                              key={clip.id}
                              type="button"
                              onClick={() =>
                                setSelectedClipByReel((prev) => ({
                                  ...prev,
                                  [reel.id]: clip.id,
                                }))
                              }
                              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition active:scale-[0.99] ${
                                isSelected
                                  ? "border-[#0B1F3A] bg-blue-50/75 shadow-2xs"
                                  : "border-slate-200 bg-white hover:bg-slate-50"
                              }`}
                            >
                              <div className="flex min-w-0 items-center gap-3">
                                <span
                                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                                    isSelected
                                      ? "bg-[#0B1F3A] text-white"
                                      : "bg-slate-100 text-slate-600"
                                  }`}
                                >
                                  {isSelected ? (
                                    <Play className="h-3.5 w-3.5 fill-white" />
                                  ) : (
                                    idx + 1
                                  )}
                                </span>
                                <div className="min-w-0">
                                  <div className="truncate text-xs font-semibold text-slate-900">
                                    {clip.title}
                                  </div>
                                  <div className="mt-0.5 flex items-center gap-2 text-[11px] text-slate-500">
                                    <span>{clip.eventType}</span>
                                    <span>•</span>
                                    <span className="inline-flex items-center gap-1 font-mono">
                                      <Clock className="h-3 w-3" />
                                      {clip.timestamp} ({clip.durationSeconds}s)
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default function ParentViewPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading parent view...
        </div>
      }
    >
      <ParentViewContent />
    </Suspense>
  );
}
