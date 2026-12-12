"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Film,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  UserCheck,
} from "lucide-react";
import { useSidelineReel } from "@/context/SidelineReelContext";
import { useToast } from "@/components/ToastProvider";
import { SimulatedPitchPlayer } from "@/components/SimulatedPitchPlayer";
import { ClipStatusBadge, ReelStatusBadge } from "@/components/StatusBadge";

function HighlightReviewContent() {
  const searchParams = useSearchParams();
  const { showToast } = useToast();
  const {
    state,
    reassignClipPlayer,
    markClipReviewed,
    removeClip,
    restoreClip,
    approveReel,
    getClipsForReel,
    getReel,
  } = useSidelineReel();

  const initialMatchId =
    searchParams.get("match") ?? state.matches[0]?.id ?? "";
  const initialPlayerId =
    searchParams.get("player") ?? state.players[0]?.id ?? "";
  const initialClipId = searchParams.get("clip") ?? "";

  const [selectedMatchId, setSelectedMatchId] = useState(initialMatchId);
  const [selectedPlayerId, setSelectedPlayerId] = useState(initialPlayerId);
  const [selectedClipId, setSelectedClipId] = useState(initialClipId);
  const [recapDraftByReel, setRecapDraftByReel] = useState<
    Record<string, string>
  >({});
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const activeMatch =
    state.matches.find((m) => m.id === selectedMatchId) ?? state.matches[0];
  const activePlayer =
    state.players.find((p) => p.id === selectedPlayerId) ?? state.players[0];

  const activeClips = useMemo(
    () =>
      activeMatch && activePlayer
        ? getClipsForReel(activeMatch.id, activePlayer.id)
        : [],
    [activeMatch, activePlayer, getClipsForReel]
  );

  const removedClips = useMemo(
    () =>
      activeMatch && activePlayer
        ? state.clips.filter(
            (c) =>
              c.matchId === activeMatch.id &&
              c.playerId === activePlayer.id &&
              c.status === "removed"
          )
        : [],
    [activeMatch, activePlayer, state.clips]
  );

  const currentReel =
    activeMatch && activePlayer
      ? getReel(activeMatch.id, activePlayer.id)
      : undefined;

  const reelKey = `${activeMatch?.id ?? ""}:${activePlayer?.id ?? ""}`;
  const recapDraft =
    recapDraftByReel[reelKey] ??
    currentReel?.weeklyRecapSummary ??
    `${activePlayer?.name ?? "Player"} highlight reel from ${activeMatch?.homeTeam ?? "match"}.`;

  const selectedClip =
    activeClips.find((c) => c.id === selectedClipId) ?? activeClips[0] ?? null;

  const handlePlayerReassign = (newPlayerId: string) => {
    if (!selectedClip) return;
    const res = reassignClipPlayer(selectedClip.id, newPlayerId);
    setFeedback({ type: res.ok ? "success" : "error", text: res.message });
    showToast({
      tone: res.ok ? "success" : "error",
      title: res.ok ? "Player Reassigned" : "Reassignment Failed",
      description: res.message,
    });
  };

  const handleMarkReviewed = () => {
    if (!selectedClip) return;
    const res = markClipReviewed(selectedClip.id);
    setFeedback({ type: res.ok ? "success" : "error", text: res.message });
    showToast({
      tone: res.ok ? "success" : "error",
      title: res.ok ? "Clip Reviewed" : "Action Failed",
      description: res.message,
    });
  };

  const handleRemoveClip = () => {
    if (!selectedClip) return;
    const res = removeClip(selectedClip.id);
    setFeedback({ type: res.ok ? "success" : "error", text: res.message });
    showToast({
      tone: res.ok ? "info" : "error",
      title: res.ok ? "Clip Removed from Reel" : "Removal Failed",
      description: res.message,
    });
  };

  const handleApproveReel = () => {
    if (!activeMatch || !activePlayer) return;
    const res = approveReel(activeMatch.id, activePlayer.id, recapDraft);
    setFeedback({ type: res.ok ? "success" : "error", text: res.message });
    showToast({
      tone: res.ok ? "success" : "error",
      title: res.ok ? "Reel Approved & Published" : "Cannot Approve Reel",
      description: res.message,
    });
  };

  const reviewedCount = activeClips.filter(
    (c) => c.status === "reviewed"
  ).length;
  const isApproved = currentReel?.status === "approved";

  return (
    <div className="space-y-6">
      {/* Studio Header + Match Selector */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-semibold text-[#0B1F3A] shadow-2xs">
            <Sparkles className="h-3 w-3 text-emerald-600" />
            Coach Review Studio
          </div>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900">
            Highlight Review
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Verify clip accuracy, correct player assignments, remove false positives, and approve reels for parents.
          </p>
        </div>

        <label className="flex items-center gap-2 text-xs font-semibold text-slate-600">
          Match:
          <select
            value={activeMatch?.id ?? ""}
            onChange={(e) => {
              setSelectedMatchId(e.target.value);
              setFeedback(null);
            }}
            className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-900 shadow-xs transition focus:border-[#0B1F3A] focus:outline-none"
          >
            {state.matches.map((m) => (
              <option key={m.id} value={m.id}>
                {m.matchday}: {m.homeTeam} vs {m.awayTeam} ({m.date})
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Player Reel Tabs */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {state.players.map((player) => {
          const clips = activeMatch
            ? getClipsForReel(activeMatch.id, player.id)
            : [];
          const reel = activeMatch
            ? getReel(activeMatch.id, player.id)
            : undefined;
          const isSelected = activePlayer?.id === player.id;

          return (
            <button
              key={player.id}
              type="button"
              onClick={() => {
                setSelectedPlayerId(player.id);
                setFeedback(null);
              }}
              className={`card-3d flex items-center justify-between rounded-2xl border p-4 text-left transition active:scale-[0.99] ${
                isSelected
                  ? "border-[#0B1F3A] bg-white ring-2 ring-[#0B1F3A]/15"
                  : "border-slate-200/90 bg-white/80 hover:bg-white"
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold shadow-xs ${
                    isSelected
                      ? "bg-gradient-to-br from-[#0B1F3A] to-[#1a3a6c] text-white"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  #{player.jerseyNumber}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">
                    {player.name}
                  </div>
                  <div className="text-xs text-slate-500">
                    {clips.length} {clips.length === 1 ? "clip" : "clips"}
                  </div>
                </div>
              </div>
              <ReelStatusBadge status={reel?.status ?? "pending_review"} />
            </button>
          );
        })}
      </div>

      {/* Inline Feedback Banner */}
      {feedback && (
        <div
          role="status"
          className={`flex flex-col gap-2 rounded-2xl border px-4 py-3 text-sm shadow-xs sm:flex-row sm:items-center sm:justify-between ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-900"
              : "border-red-200 bg-red-50 text-red-900"
          }`}
        >
          <div className="flex items-center gap-2 font-medium">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{feedback.text}</span>
          </div>
          {feedback.type === "success" && isApproved && (
            <Link
              href={`/parent?player=${activePlayer?.id ?? ""}`}
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-800 underline hover:text-emerald-950"
            >
              View Published Reel in Parent View
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      )}

      {/* Main Studio Two-Column Workspace */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Cinema Video Player + Match Timeline + Clip Controls */}
        <div className="space-y-5 lg:col-span-7">
          {selectedClip ? (
            <>
              <SimulatedPitchPlayer
                clip={selectedClip}
                player={activePlayer}
              />

              {/* Timeline-Inspired Match Clip Strip */}
              {activeClips.length > 0 && (
                <div className="rounded-2xl border border-slate-800/90 bg-[#081222] p-3.5 text-white shadow-lg">
                  <div className="mb-2.5 flex items-center justify-between text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    <span>Match Timeline ({activeClips.length} Clips)</span>
                    <span className="font-mono text-slate-300">
                      Active: {selectedClip.timestamp}
                    </span>
                  </div>
                  <div className="flex gap-2 overflow-x-auto pb-1">
                    {activeClips.map((clip) => {
                      const isCurrent = clip.id === selectedClip.id;
                      return (
                        <button
                          key={clip.id}
                          type="button"
                          onClick={() => setSelectedClipId(clip.id)}
                          className={`flex min-w-[124px] shrink-0 flex-col rounded-xl border px-3 py-2 text-left transition active:scale-[0.98] ${
                            isCurrent
                              ? "border-emerald-400/70 bg-emerald-500/15 text-white shadow-sm"
                              : "border-white/10 bg-white/5 text-slate-300 hover:bg-white/10"
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold text-emerald-300">
                              {clip.timestamp}
                            </span>
                            <span
                              className={`h-2 w-2 rounded-full ${
                                clip.status === "reviewed"
                                  ? "bg-emerald-400"
                                  : "bg-amber-400"
                              }`}
                            />
                          </div>
                          <span className="mt-1 truncate text-[11px] font-medium text-slate-200">
                            {clip.eventType}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Clip Verification & Reassignment Controls */}
              <div className="card-3d space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#0B1F3A]">
                        {selectedClip.eventType}
                      </span>
                      <span className="text-xs text-slate-400">•</span>
                      <span className="inline-flex items-center gap-1 font-mono text-xs text-slate-600">
                        <Clock className="h-3.5 w-3.5" />
                        {selectedClip.timestamp} ({selectedClip.durationSeconds}s)
                      </span>
                    </div>
                    <h2 className="mt-1 text-base font-semibold text-slate-900">
                      {selectedClip.title}
                    </h2>
                    {selectedClip.coachNote && (
                      <p className="mt-1 text-xs text-slate-500">
                        Note: {selectedClip.coachNote}
                      </p>
                    )}
                  </div>
                  <ClipStatusBadge status={selectedClip.status} />
                </div>

                {/* Reassign Player Dropdown + Action Buttons */}
                <div className="grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="block text-xs font-semibold text-slate-700">
                      Assigned Player
                    </span>
                    <select
                      value={selectedClip.playerId}
                      onChange={(e) => handlePlayerReassign(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 transition focus:border-[#0B1F3A] focus:outline-none"
                      aria-label="Assigned player"
                    >
                      {state.players.map((p) => (
                        <option key={p.id} value={p.id}>
                          #{p.jerseyNumber} {p.name} ({p.position})
                        </option>
                      ))}
                    </select>
                  </label>

                  <div className="flex items-end gap-2.5">
                    <button
                      type="button"
                      onClick={handleMarkReviewed}
                      disabled={selectedClip.status === "reviewed"}
                      className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold transition active:scale-[0.98] ${
                        selectedClip.status === "reviewed"
                          ? "cursor-default border border-emerald-200 bg-emerald-50 text-emerald-700"
                          : "bg-[#0B1F3A] text-white shadow-sm hover:bg-[#132f57]"
                      }`}
                    >
                      <UserCheck className="h-4 w-4" />
                      {selectedClip.status === "reviewed"
                        ? "Reviewed"
                        : "Mark as Reviewed"}
                    </button>

                    <button
                      type="button"
                      onClick={handleRemoveClip}
                      className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-red-200 bg-white px-3.5 py-2.5 text-xs font-semibold text-red-700 transition hover:bg-red-50 active:scale-[0.98]"
                      title="Remove irrelevant clip from this reel"
                    >
                      <Trash2 className="h-4 w-4" />
                      Remove Clip
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1">
                    <Sparkles className="h-3.5 w-3.5 text-[#0B1F3A]" />
                    Simulated AI Confidence: {selectedClip.aiConfidence}%
                  </span>
                  {selectedClip.playerId !== selectedClip.originalAiPlayerId && (
                    <span className="font-semibold text-blue-700">
                      Reassigned from{" "}
                      {state.players.find(
                        (p) => p.id === selectedClip.originalAiPlayerId
                      )?.name ?? "original player"}
                    </span>
                  )}
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center">
              <Film className="mx-auto h-9 w-9 text-slate-400" />
              <h3 className="mt-3 text-sm font-semibold text-slate-900">
                No active clips in {activePlayer?.name}&apos;s reel
              </h3>
              <p className="mt-1 text-xs text-slate-500">
                Reassign a clip from another player or restore a removed clip on the right to build this reel.
              </p>
            </div>
          )}
        </div>

        {/* Right: Player Info, Reel Queue & Approval Panel */}
        <div className="space-y-5 lg:col-span-5">
          {/* Player Info Panel */}
          {activePlayer && (
            <div className="card-3d flex items-center justify-between rounded-2xl border border-slate-200/90 bg-gradient-to-r from-[#0B1F3A] to-[#143461] p-4 text-white">
              <div className="flex items-center gap-3.5">
                <img
                  src={activePlayer.avatarUrl}
                  alt={activePlayer.name}
                  className="h-12 w-12 shrink-0 rounded-xl border border-white/20 object-cover shadow-sm"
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
                  <div className="mt-0.5 text-xs text-slate-300">
                    {activePlayer.position} • Parent: {activePlayer.parentName}
                  </div>
                </div>
              </div>
              <div className="text-right text-xs text-slate-300">
                <div className="font-mono font-bold text-white">
                  {reviewedCount}/{activeClips.length}
                </div>
                <div>reviewed</div>
              </div>
            </div>
          )}

          {/* Clips in Reel */}
          <section className="card-3d overflow-hidden rounded-2xl border border-slate-200/90 bg-white">
            <div className="flex items-center justify-between border-b border-slate-200/80 bg-slate-50/70 px-4 py-3.5">
              <div>
                <h3 className="text-sm font-semibold text-slate-900">
                  Reel Queue ({activeClips.length})
                </h3>
                <p className="text-xs text-slate-500">
                  Click any clip to load it in the review player
                </p>
              </div>
              <ReelStatusBadge
                status={currentReel?.status ?? "pending_review"}
              />
            </div>

            {activeClips.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No active clips assigned to this player for this match.
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {activeClips.map((clip) => {
                  const isCurrent = selectedClip?.id === clip.id;
                  return (
                    <button
                      key={clip.id}
                      type="button"
                      onClick={() => setSelectedClipId(clip.id)}
                      className={`flex w-full items-start justify-between gap-3 px-4 py-3 text-left transition ${
                        isCurrent ? "bg-blue-50/80" : "hover:bg-slate-50"
                      }`}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-[#0B1F3A]">
                            {clip.timestamp}
                          </span>
                          <span className="text-xs font-medium text-slate-500">
                            {clip.eventType} • {clip.durationSeconds}s
                          </span>
                        </div>
                        <div className="mt-0.5 truncate text-xs font-semibold text-slate-900">
                          {clip.title}
                        </div>
                      </div>
                      <ClipStatusBadge status={clip.status} />
                    </button>
                  );
                })}
              </div>
            )}

            {/* Removed Clips */}
            {removedClips.length > 0 && (
              <div className="border-t border-slate-200 bg-slate-50/90 px-4 py-3">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  Removed from Reel ({removedClips.length})
                </div>
                <div className="mt-2 space-y-2">
                  {removedClips.map((clip) => (
                    <div
                      key={clip.id}
                      className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs"
                    >
                      <span className="truncate text-slate-500 line-through">
                        {clip.timestamp} — {clip.title}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const res = restoreClip(clip.id);
                          setFeedback({
                            type: res.ok ? "success" : "error",
                            text: res.message,
                          });
                          showToast({
                            tone: res.ok ? "info" : "error",
                            title: res.ok ? "Clip Restored" : "Restore Failed",
                            description: res.message,
                          });
                        }}
                        className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#0B1F3A] hover:underline"
                      >
                        <RotateCcw className="h-3 w-3" />
                        Restore
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>

          {/* Approve & Publish Panel */}
          <section className="card-3d space-y-4 rounded-2xl border border-slate-200/90 bg-white p-5">
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-emerald-600" />
              <h3 className="text-sm font-semibold text-slate-900">
                Approve &amp; Publish to Parent View
              </h3>
            </div>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600">
                Weekly Recap Note for {activePlayer?.parentName ?? "Parents"}
              </span>
              <textarea
                rows={3}
                value={recapDraft}
                onChange={(e) =>
                  setRecapDraftByReel((prev) => ({
                    ...prev,
                    [reelKey]: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 transition focus:border-[#0B1F3A] focus:outline-none"
                placeholder="Add a brief coaching note for the family..."
              />
            </label>

            {isApproved ? (
              <div className="space-y-2.5 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-800">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  Reel Approved &amp; Published
                </div>
                <p className="text-xs text-emerald-700">
                  Approved by {currentReel?.approvedBy ?? state.coachName}
                  {currentReel?.approvedAt ? ` on ${currentReel.approvedAt}` : ""}.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Link
                    href={`/parent?player=${activePlayer?.id ?? ""}`}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                  >
                    Open Parent View
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <button
                    type="button"
                    onClick={handleApproveReel}
                    className="rounded-xl border border-emerald-300 bg-white px-3.5 py-2 text-xs font-semibold text-emerald-800 transition hover:bg-emerald-100 active:scale-[0.98]"
                  >
                    Update Recap Note
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={handleApproveReel}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700 active:scale-[0.98]"
              >
                <CheckCircle2 className="h-4 w-4" />
                Approve {activePlayer?.name}&apos;s Reel
              </button>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}

export default function HighlightReviewPage() {
  return (
    <Suspense
      fallback={
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-sm text-slate-500">
          Loading highlight review workspace...
        </div>
      }
    >
      <HighlightReviewContent />
    </Suspense>
  );
}
