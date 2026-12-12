"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Calendar,
  CheckSquare,
  Clock,
  Film,
  MapPin,
  Play,
  Sparkles,
} from "lucide-react";
import { useSidelineReel } from "@/context/SidelineReelContext";
import { ClipStatus, HighlightClip } from "@/types/sidelinereel";
import { ClipStatusBadge } from "./StatusBadge";
import { ClipPreviewModal } from "./ClipPreviewModal";

export function MatchHighlightsView({ matchId }: { matchId?: string }) {
  const { state } = useSidelineReel();
  const activeMatch =
    state.matches.find((m) => m.id === matchId) ?? state.matches[0];

  const [playerFilter, setPlayerFilter] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<ClipStatus | "all">("all");
  const [previewClip, setPreviewClip] = useState<HighlightClip | null>(null);

  const matchClips = useMemo(() => {
    if (!activeMatch) return [];
    return state.clips.filter((clip) => {
      if (clip.matchId !== activeMatch.id) return false;
      if (playerFilter !== "all" && clip.playerId !== playerFilter) return false;
      if (statusFilter !== "all" && clip.status !== statusFilter) return false;
      return true;
    });
  }, [activeMatch, state.clips, playerFilter, statusFilter]);

  if (!activeMatch) {
    return (
      <div className="card-3d rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <p className="text-sm font-semibold text-slate-800">Match not found.</p>
        <Link
          href="/"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#0B1F3A] hover:underline"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Coach Dashboard
        </Link>
      </div>
    );
  }

  const getPlayer = (id: string) => state.players.find((p) => p.id === id);

  return (
    <div className="space-y-6">
      {/* Breadcrumb + Match Switcher */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 transition hover:text-[#0B1F3A]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Coach Dashboard
        </Link>

        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-500">Match:</span>
          <div className="flex flex-wrap gap-1.5">
            {state.matches.map((m) => (
              <Link
                key={m.id}
                href={`/matches/${m.id}`}
                className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition active:scale-[0.98] ${
                  m.id === activeMatch.id
                    ? "bg-[#0B1F3A] text-white shadow-sm"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {m.matchday}: vs {m.awayTeam.replace(" U14", "")}
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* Deep Navy Match Header Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#07142B] via-[#0B1F3A] to-[#132F57] p-6 text-white shadow-xl sm:p-7">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-emerald-500/15 blur-3xl"
        />
        <div className="relative z-10 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-300">
                {activeMatch.competition}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 backdrop-blur-sm">
                <Sparkles className="h-3 w-3" />
                {activeMatch.processingStatus} (Demo)
              </span>
            </div>
            <h1 className="mt-2.5 text-xl font-bold tracking-tight text-white sm:text-2xl">
              {activeMatch.homeTeam}{" "}
              <span className="mx-1.5 rounded-lg bg-white/12 px-2.5 py-0.5 font-mono text-base text-emerald-300 ring-1 ring-white/15">
                {activeMatch.homeScore} - {activeMatch.awayScore}
              </span>{" "}
              {activeMatch.awayTeam}
            </h1>
            <div className="mt-2.5 flex flex-wrap items-center gap-4 text-xs text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" />
                {activeMatch.date}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-slate-400" />
                {activeMatch.venue}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Film className="h-3.5 w-3.5 text-slate-400" />
                Full Footage: {activeMatch.footageDuration}
              </span>
            </div>
          </div>

          <Link
            href={`/review?match=${activeMatch.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#0B1F3A] shadow-lg transition hover:bg-slate-100 active:scale-[0.98]"
          >
            <CheckSquare className="h-4 w-4 text-emerald-600" />
            Open Highlight Review
          </Link>
        </div>
      </section>

      {/* Filters Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/90 bg-white px-5 py-3.5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm font-semibold text-slate-900">
          AI-Generated Highlights ({matchClips.length})
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            Player
            <select
              value={playerFilter}
              onChange={(e) => setPlayerFilter(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition focus:border-[#0B1F3A] focus:outline-none"
            >
              <option value="all">All Players</option>
              {state.players.map((p) => (
                <option key={p.id} value={p.id}>
                  #{p.jerseyNumber} {p.name}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
            Status
            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(e.target.value as ClipStatus | "all")
              }
              className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-800 transition focus:border-[#0B1F3A] focus:outline-none"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending Review</option>
              <option value="reviewed">Reviewed</option>
              <option value="removed">Removed</option>
            </select>
          </label>
        </div>
      </div>

      {/* Video Library Grid */}
      {matchClips.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <Film className="mx-auto h-9 w-9 text-slate-400" />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            No clips match the current filters
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Try clearing the player or status filter to view all generated highlights.
          </p>
          <button
            type="button"
            onClick={() => {
              setPlayerFilter("all");
              setStatusFilter("all");
            }}
            className="mt-4 rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 active:scale-[0.98]"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {matchClips.map((clip) => {
            const player = getPlayer(clip.playerId);
            const wasReassigned = clip.playerId !== clip.originalAiPlayerId;

            return (
              <article
                key={clip.id}
                className={`card-3d group flex flex-col justify-between overflow-hidden rounded-2xl border bg-white ${
                  clip.status === "removed"
                    ? "border-slate-200 opacity-75"
                    : "border-slate-200/90"
                }`}
              >
                {/* Football Action Thumbnail with Play Icon Overlay & Dark Duration Badge */}
                <div className="relative aspect-[16/8] w-full overflow-hidden rounded-t-2xl bg-[#07142B]">
                  <img
                    src={clip.thumbnailUrl}
                    alt={`${clip.title} demonstration thumbnail`}
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                  />

                  {/* Gradient Overlay */}
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/20 to-slate-950/45" />

                  <div className="absolute inset-x-0 top-0 flex items-center justify-between p-3.5">
                    <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 font-mono text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                      {clip.timestamp}
                    </span>
                    <span className="rounded-lg bg-slate-950/90 px-2.5 py-1 font-mono text-[11px] font-semibold text-slate-100 ring-1 ring-white/15 backdrop-blur-md">
                      0:{String(clip.durationSeconds).padStart(2, "0")} • Demo
                    </span>
                  </div>

                  {/* Center Play Icon Overlay */}
                  <button
                    type="button"
                    onClick={() => setPreviewClip(clip)}
                    className="absolute inset-0 flex items-center justify-center bg-slate-950/10 transition group-hover:bg-slate-950/25"
                    aria-label={`Preview clip: ${clip.title}`}
                  >
                    <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/95 text-[#0B1F3A] shadow-xl ring-4 ring-white/25 transition duration-200 group-hover:scale-110">
                      <Play className="ml-0.5 h-5 w-5 fill-[#0B1F3A]" />
                    </span>
                  </button>

                  <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between p-3.5">
                    <span className="rounded-md bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300 ring-1 ring-emerald-400/30 backdrop-blur-md">
                      {clip.eventType}
                    </span>

                    <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-[11px] font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
                      Click to Preview
                    </span>
                  </div>
                </div>

                {/* Clip Details */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        {player ? (
                          <img
                            src={player.avatarUrl}
                            alt={player.name}
                            className="h-7 w-7 rounded-lg border border-slate-200 object-cover"
                          />
                        ) : (
                          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#0B1F3A] text-[10px] font-bold text-white">
                            ?
                          </span>
                        )}
                        <span className="text-xs font-semibold text-slate-900">
                          {player
                            ? `#${player.jerseyNumber} ${player.name}`
                            : "Unassigned"}
                        </span>
                        {wasReassigned && (
                          <span className="rounded-md bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700 ring-1 ring-blue-200">
                            Reassigned
                          </span>
                        )}
                      </div>
                      <ClipStatusBadge status={clip.status} />
                    </div>

                    <h3 className="mt-2.5 text-sm font-semibold leading-snug text-slate-900">
                      {clip.title}
                    </h3>

                    <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" />
                        {clip.durationSeconds}s duration
                      </span>
                      <span>•</span>
                      <span>Simulated AI match: {clip.aiConfidence}%</span>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3.5">
                    <span className="text-[11px] font-medium text-slate-400">
                      {clip.simulation.actionLabel}
                    </span>
                    <Link
                      href={`/review?match=${activeMatch.id}&player=${clip.playerId}&clip=${clip.id}`}
                      className="text-xs font-semibold text-[#0B1F3A] hover:underline"
                    >
                      Review / Edit Assignment →
                    </Link>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Preview Modal */}
      <ClipPreviewModal
        clip={previewClip}
        player={previewClip ? getPlayer(previewClip.playerId) : undefined}
        match={activeMatch}
        onClose={() => setPreviewClip(null)}
        actionButton={
          previewClip ? (
            <Link
              href={`/review?match=${activeMatch.id}&player=${previewClip.playerId}&clip=${previewClip.id}`}
              className="rounded-xl bg-[#0B1F3A] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#132f57]"
            >
              Review in Workspace
            </Link>
          ) : null
        }
      />
    </div>
  );
}
