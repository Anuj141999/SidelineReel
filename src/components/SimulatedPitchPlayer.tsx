"use client";

import React, { useEffect, useRef, useState } from "react";
import { Pause, Play, RotateCcw, Volume2, VolumeX } from "lucide-react";
import { HighlightClip, Player } from "@/types/sidelinereel";

interface SimulatedPitchPlayerProps {
  clip: HighlightClip;
  player?: Player;
  autoPlay?: boolean;
  compact?: boolean;
}

function parseTimestampSeconds(ts: string): number {
  const parts = ts.split(":").map(Number);
  if (parts.length === 2 && !Number.isNaN(parts[0]) && !Number.isNaN(parts[1])) {
    return parts[0] * 60 + parts[1];
  }
  return 0;
}

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function SimulatedPitchPlayer(props: SimulatedPitchPlayerProps) {
  return <SimulatedPitchPlayerInner key={props.clip.id} {...props} />;
}

function SimulatedPitchPlayerInner({
  clip,
  player,
  autoPlay = false,
  compact = false,
}: SimulatedPitchPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(autoPlay);
  const [progress, setProgress] = useState(0); // 0 to 1
  const [isMuted, setIsMuted] = useState(true);
  const [playbackSpeed, setPlaybackSpeed] = useState<1 | 0.5>(1);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  useEffect(() => {
    if (!isPlaying) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      lastTimeRef.current = null;
      return;
    }

    const durationMs = Math.max(clip.durationSeconds, 6) * 1000;

    const tick = (now: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = now;
      }
      const delta = (now - lastTimeRef.current) * playbackSpeed;
      lastTimeRef.current = now;

      setProgress((prev) => {
        const next = prev + delta / durationMs;
        if (next >= 1) {
          setIsPlaying(false);
          return 1;
        }
        return next;
      });

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [isPlaying, clip.durationSeconds, playbackSpeed]);

  const baseSeconds = parseTimestampSeconds(clip.timestamp);
  const currentElapsed = progress * clip.durationSeconds;
  const currentMatchClock = formatClock(baseSeconds + currentElapsed);

  const { startX, startY, endX, endY, actionLabel } = clip.simulation;
  const eased = 1 - Math.pow(1 - progress, 2);
  const ballX = startX + (endX - startX) * eased;
  const ballY = startY + (endY - startY) * eased;
  const playerX = startX + (endX - startX) * eased * 0.72;
  const playerY = startY + (endY - startY) * eased * 0.72;

  const handleTogglePlay = () => {
    if (progress >= 1) {
      setProgress(0);
    }
    setIsPlaying((prev) => !prev);
  };

  const handleRestart = () => {
    setProgress(0);
    setIsPlaying(true);
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#050D1A] shadow-2xl">
      {/* Dark Cinema Viewport */}
      <div
        className={`relative w-full select-none overflow-hidden bg-gradient-to-b from-[#07142B] to-[#050D1A] ${
          compact ? "aspect-video" : "aspect-video"
        }`}
      >
        {/* Top Overlay: Match Clock + Simulated Demo Label */}
        <div className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-3.5 py-3 sm:px-4">
          <div className="flex items-center gap-2">
            <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 font-mono text-xs font-semibold text-white ring-1 ring-white/15 backdrop-blur-md">
              {currentMatchClock}
            </span>
            <span className="rounded-lg bg-blue-950/85 px-2.5 py-1 text-[11px] font-semibold text-blue-100 ring-1 ring-blue-400/30 backdrop-blur-md">
              {clip.eventType}
            </span>
          </div>
          <span className="rounded-lg bg-slate-950/85 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300 ring-1 ring-white/15 backdrop-blur-md">
            Simulated Demo Video
          </span>
        </div>

        {/* SVG Tactical Pitch Simulation */}
        <svg
          viewBox="0 0 100 62"
          className="h-full w-full"
          preserveAspectRatio="xMidYMid slice"
          aria-label={`Simulated video preview for ${clip.title}`}
        >
          <defs>
            <radialGradient id="pitchLight" cx="50%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#34d399" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#050D1A" stopOpacity="0.3" />
            </radialGradient>
          </defs>
          <rect x="0" y="0" width="100" height="62" fill="#124727" />
          {[0, 20, 40, 60, 80].map((x) => (
            <rect key={x} x={x} y="0" width="10" height="62" fill="#166534" opacity="0.55" />
          ))}
          <rect x="0" y="0" width="100" height="62" fill="url(#pitchLight)" />

          {/* Pitch markings */}
          <rect
            x="4"
            y="4"
            width="92"
            height="54"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.4"
          />
          <line
            x1="50"
            y1="4"
            x2="50"
            y2="58"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.4"
          />
          <circle
            cx="50"
            cy="31"
            r="8"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.4"
          />
          <rect
            x="4"
            y="16"
            width="14"
            height="30"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.4"
          />
          <rect
            x="82"
            y="16"
            width="14"
            height="30"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="0.4"
          />
          <rect x="96" y="25" width="2" height="12" fill="rgba(255,255,255,0.2)" stroke="white" strokeWidth="0.4" />
          <rect x="2" y="25" width="2" height="12" fill="rgba(255,255,255,0.2)" stroke="white" strokeWidth="0.4" />

          {/* Trajectory line */}
          <line
            x1={startX}
            y1={(startY / 100) * 54 + 4}
            x2={ballX}
            y2={(ballY / 100) * 54 + 4}
            stroke="#fbbf24"
            strokeWidth="0.75"
            strokeDasharray="1.4 1.2"
            opacity="0.9"
          />

          {/* Supporting teammate markers */}
          <circle cx="58" cy="22" r="1.8" fill="#1e3a8a" stroke="white" strokeWidth="0.4" opacity="0.85" />
          <circle cx="78" cy="41" r="1.8" fill="#1e3a8a" stroke="white" strokeWidth="0.4" opacity="0.85" />
          {/* Opponent markers */}
          <circle cx="80" cy="28" r="1.8" fill="#dc2626" stroke="white" strokeWidth="0.4" opacity="0.85" />
          <circle cx="88" cy="34" r="1.8" fill="#dc2626" stroke="white" strokeWidth="0.4" opacity="0.85" />

          {/* Highlighted Player Marker */}
          <g transform={`translate(${playerX}, ${(playerY / 100) * 54 + 4})`}>
            <circle
              r="3.6"
              fill="none"
              stroke="#34d399"
              strokeWidth="0.55"
              opacity="0.85"
            />
            <circle r="2.4" fill="#0B1F3A" stroke="#ffffff" strokeWidth="0.55" />
            <text
              textAnchor="middle"
              dominantBaseline="central"
              fill="#ffffff"
              fontSize="2.2"
              fontWeight="700"
            >
              {player?.jerseyNumber ?? "?"}
            </text>
          </g>

          {/* Ball */}
          <circle
            cx={ballX}
            cy={(ballY / 100) * 54 + 4}
            r="1.4"
            fill="#ffffff"
            stroke="#0f172a"
            strokeWidth="0.45"
          />
        </svg>

        {/* Bottom Overlay */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/95 via-slate-950/60 to-transparent px-4 py-3">
          <div className="flex items-center gap-2 text-xs text-white">
            <span className="font-semibold">
              {player ? `#${player.jerseyNumber} ${player.name}` : "Unassigned"}
            </span>
            <span className="text-slate-400">•</span>
            <span className="text-slate-200">{actionLabel}</span>
          </div>
          <span className="font-mono text-[11px] text-slate-300">
            {Math.round(currentElapsed)}s / {clip.durationSeconds}s
          </span>
        </div>

        {/* Center Play Overlay when paused */}
        {!isPlaying && (
          <button
            type="button"
            onClick={handleTogglePlay}
            className="absolute inset-0 flex items-center justify-center bg-slate-950/25 transition hover:bg-slate-950/35"
            aria-label="Play simulated clip"
          >
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/95 text-[#0B1F3A] shadow-2xl ring-4 ring-white/25 transition hover:scale-105">
              <Play className="ml-0.5 h-6 w-6 fill-[#0B1F3A]" />
            </span>
          </button>
        )}
      </div>

      {/* Studio Controls Bar + Timeline with Clip Markers */}
      <div className="space-y-2 border-t border-slate-800/90 bg-[#081222] px-4 py-3 text-slate-200">
        {/* Interactive Timeline with Keyframe Clip Markers */}
        <div className="relative flex items-center">
          <div className="relative h-2 w-full rounded-full bg-slate-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-emerald-500 to-emerald-400 transition-all duration-75"
              style={{ width: `${Math.round(progress * 100)}%` }}
            />
            {/* Keyframe Clip Markers */}
            {[
              { pct: 18, label: "Build-up" },
              { pct: 55, label: clip.simulation.actionLabel },
              { pct: 85, label: "Outcome" },
            ].map((marker) => (
              <button
                key={marker.pct}
                type="button"
                onClick={() => {
                  setIsPlaying(false);
                  setProgress(marker.pct / 100);
                }}
                style={{ left: `${marker.pct}%` }}
                title={`Jump to ${marker.label}`}
                aria-label={`Jump to ${marker.label}`}
                className="group/marker absolute top-1/2 h-3 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber-400 ring-2 ring-[#081222] transition hover:scale-125 hover:bg-amber-300"
              >
                <span className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-slate-950 px-1.5 py-0.5 text-[10px] font-medium text-white opacity-0 shadow ring-1 ring-white/15 transition group-hover/marker:opacity-100">
                  {marker.label}
                </span>
              </button>
            ))}
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={Math.round(progress * 100)}
            onChange={(e) => {
              setIsPlaying(false);
              setProgress(Number(e.target.value) / 100);
            }}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            aria-label="Clip playback progress"
          />
        </div>

        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleTogglePlay}
              className="rounded-lg bg-white/10 p-1.5 text-white transition hover:bg-white/20 active:scale-95"
              aria-label={isPlaying ? "Pause clip" : "Play clip"}
            >
              {isPlaying ? (
                <Pause className="h-4 w-4" />
              ) : (
                <Play className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95"
              aria-label="Restart clip"
            >
              <RotateCcw className="h-4 w-4" />
            </button>

            <span className="ml-1.5 font-mono text-[11px] text-slate-400">
              {currentMatchClock} • {Math.round(currentElapsed)}s / {clip.durationSeconds}s
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setPlaybackSpeed((s) => (s === 1 ? 0.5 : 1))}
              className="rounded-lg border border-white/15 bg-white/5 px-2.5 py-1 font-mono text-[11px] font-semibold transition hover:bg-white/15"
              title="Toggle playback speed"
            >
              {playbackSpeed}x
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((m) => !m)}
              className="rounded-lg p-1.5 transition hover:bg-white/10 hover:text-white"
              aria-label={isMuted ? "Unmute" : "Mute"}
            >
              {isMuted ? (
                <VolumeX className="h-4 w-4 text-slate-400" />
              ) : (
                <Volume2 className="h-4 w-4 text-emerald-400" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
