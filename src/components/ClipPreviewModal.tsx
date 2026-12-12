"use client";

import React from "react";
import { X, Clock, Sparkles } from "lucide-react";
import { HighlightClip, Match, Player } from "@/types/sidelinereel";
import { SimulatedPitchPlayer } from "./SimulatedPitchPlayer";
import { ClipStatusBadge } from "./StatusBadge";

interface ClipPreviewModalProps {
  clip: HighlightClip | null;
  player?: Player;
  match?: Match;
  onClose: () => void;
  actionButton?: React.ReactNode;
}

export function ClipPreviewModal({
  clip,
  player,
  match,
  onClose,
  actionButton,
}: ClipPreviewModalProps) {
  if (!clip) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-[1px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={`Preview clip: ${clip.title}`}
    >
      <div
        className="w-full max-w-2xl overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                {match ? `${match.homeTeam} vs ${match.awayTeam}` : "Match Clip"}
              </span>
              <ClipStatusBadge status={clip.status} />
            </div>
            <h3 className="mt-1 text-base font-semibold text-slate-900">
              {clip.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close preview"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="p-5">
          <SimulatedPitchPlayer clip={clip} player={player} autoPlay />

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm">
            <div className="flex flex-wrap items-center gap-4 text-slate-600">
              <span>
                <strong className="font-semibold text-slate-900">Player:</strong>{" "}
                {player ? `${player.name} (#${player.jerseyNumber})` : "Unassigned"}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-slate-400" />
                {clip.timestamp} ({clip.durationSeconds}s)
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <Sparkles className="h-3.5 w-3.5 text-blue-600" />
                Simulated AI: {clip.aiConfidence}%
              </span>
            </div>
            {actionButton}
          </div>
        </div>
      </div>
    </div>
  );
}
