"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { INITIAL_SIDELINEREEL_STATE } from "@/data/sampleData";
import {
  HighlightClip,
  PlayerReel,
  SidelineReelState,
} from "@/types/sidelinereel";

const STORAGE_KEY = "sidelinereel_mvp_state_v1";

interface ActionResult {
  ok: boolean;
  message: string;
}

interface SidelineReelContextValue {
  state: SidelineReelState;
  isHydrated: boolean;
  reassignClipPlayer: (clipId: string, newPlayerId: string) => ActionResult;
  markClipReviewed: (clipId: string) => ActionResult;
  removeClip: (clipId: string) => ActionResult;
  restoreClip: (clipId: string) => ActionResult;
  approveReel: (
    matchId: string,
    playerId: string,
    recapNote?: string
  ) => ActionResult;
  resetDemoData: () => void;
  getClipsForReel: (matchId: string, playerId: string) => HighlightClip[];
  getReel: (matchId: string, playerId: string) => PlayerReel | undefined;
}

const SidelineReelContext = createContext<SidelineReelContextValue | null>(
  null
);

export function SidelineReelProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [state, setState] = useState<SidelineReelState>(
    INITIAL_SIDELINEREEL_STATE
  );
  const [isHydrated, setIsHydrated] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved) as SidelineReelState;
          if (parsed && Array.isArray(parsed.clips) && Array.isArray(parsed.reels)) {
            setState(parsed);
          }
        }
      } catch {
        // Fall back to initial sample data if localStorage is unavailable or corrupt
      } finally {
        setIsHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state, isHydrated]);

  const reassignClipPlayer = useCallback(
    (clipId: string, newPlayerId: string): ActionResult => {
      const targetClip = state.clips.find((c) => c.id === clipId);
      const targetPlayer = state.players.find((p) => p.id === newPlayerId);
      if (!targetClip || !targetPlayer) {
        return { ok: false, message: "Clip or target player not found." };
      }
      if (targetClip.playerId === newPlayerId) {
        return { ok: true, message: `Clip is already assigned to ${targetPlayer.name}.` };
      }

      const previousPlayerId = targetClip.playerId;

      setState((prev) => {
        const updatedClips = prev.clips.map((clip) =>
          clip.id === clipId ? { ...clip, playerId: newPlayerId } : clip
        );

        // Ensure a reel entry exists for (matchId, newPlayerId) and mark affected reels pending_review if modified
        const hasTargetReel = prev.reels.some(
          (r) => r.matchId === targetClip.matchId && r.playerId === newPlayerId
        );

        let updatedReels = prev.reels.map((reel) => {
          if (
            reel.matchId === targetClip.matchId &&
            (reel.playerId === previousPlayerId || reel.playerId === newPlayerId) &&
            reel.status === "approved"
          ) {
            return {
              ...reel,
              status: "pending_review" as const,
              approvedAt: undefined,
            };
          }
          return reel;
        });

        if (!hasTargetReel) {
          updatedReels = [
            ...updatedReels,
            {
              id: `reel-${targetClip.matchId}-${newPlayerId}`,
              matchId: targetClip.matchId,
              playerId: newPlayerId,
              status: "pending_review",
              weeklyRecapSummary: `${targetPlayer.name} match highlights ready for coach review.`,
            },
          ];
        }

        return {
          ...prev,
          clips: updatedClips,
          reels: updatedReels,
        };
      });

      return {
        ok: true,
        message: `Clip reassigned to ${targetPlayer.name}. Reel updated.`,
      };
    },
    [state.clips, state.players]
  );

  const markClipReviewed = useCallback(
    (clipId: string): ActionResult => {
      const targetClip = state.clips.find((c) => c.id === clipId);
      if (!targetClip) {
        return { ok: false, message: "Clip not found." };
      }
      if (targetClip.status === "removed") {
        return {
          ok: false,
          message: "Restore a removed clip before marking it reviewed.",
        };
      }

      setState((prev) => ({
        ...prev,
        clips: prev.clips.map((clip) =>
          clip.id === clipId ? { ...clip, status: "reviewed" } : clip
        ),
      }));

      return { ok: true, message: "Clip marked as reviewed." };
    },
    [state.clips]
  );

  const removeClip = useCallback(
    (clipId: string): ActionResult => {
      const targetClip = state.clips.find((c) => c.id === clipId);
      if (!targetClip) {
        return { ok: false, message: "Clip not found." };
      }

      setState((prev) => {
        const updatedClips = prev.clips.map((clip) =>
          clip.id === clipId ? { ...clip, status: "removed" as const } : clip
        );

        const remainingForPlayer = updatedClips.filter(
          (c) =>
            c.matchId === targetClip.matchId &&
            c.playerId === targetClip.playerId &&
            c.status !== "removed"
        );

        const updatedReels = prev.reels.map((reel) => {
          if (
            reel.matchId === targetClip.matchId &&
            reel.playerId === targetClip.playerId &&
            remainingForPlayer.length === 0 &&
            reel.status === "approved"
          ) {
            return {
              ...reel,
              status: "pending_review" as const,
              approvedAt: undefined,
            };
          }
          return reel;
        });

        return {
          ...prev,
          clips: updatedClips,
          reels: updatedReels,
        };
      });

      return {
        ok: true,
        message: "Irrelevant clip removed from the player's reel.",
      };
    },
    [state.clips]
  );

  const restoreClip = useCallback(
    (clipId: string): ActionResult => {
      const targetClip = state.clips.find((c) => c.id === clipId);
      if (!targetClip) {
        return { ok: false, message: "Clip not found." };
      }

      setState((prev) => ({
        ...prev,
        clips: prev.clips.map((clip) =>
          clip.id === clipId ? { ...clip, status: "pending" } : clip
        ),
      }));

      return { ok: true, message: "Clip restored to pending review." };
    },
    [state.clips]
  );

  const approveReel = useCallback(
    (matchId: string, playerId: string, recapNote?: string): ActionResult => {
      const activeClips = state.clips.filter(
        (c) =>
          c.matchId === matchId &&
          c.playerId === playerId &&
          c.status !== "removed"
      );

      if (activeClips.length === 0) {
        return {
          ok: false,
          message:
            "Cannot approve an empty reel. Assign at least one active clip to this player first.",
        };
      }

      const player = state.players.find((p) => p.id === playerId);
      const formattedTime = new Date().toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "numeric",
        minute: "2-digit",
      });

      setState((prev) => {
        const updatedClips = prev.clips.map((clip) =>
          clip.matchId === matchId &&
          clip.playerId === playerId &&
          clip.status === "pending"
            ? { ...clip, status: "reviewed" as const }
            : clip
        );

        const existingReel = prev.reels.find(
          (r) => r.matchId === matchId && r.playerId === playerId
        );

        const updatedReels = existingReel
          ? prev.reels.map((reel) =>
              reel.matchId === matchId && reel.playerId === playerId
                ? {
                    ...reel,
                    status: "approved" as const,
                    approvedAt: formattedTime,
                    approvedBy: prev.coachName,
                    weeklyRecapSummary:
                      recapNote !== undefined ? recapNote : reel.weeklyRecapSummary,
                  }
                : reel
            )
          : [
              ...prev.reels,
              {
                id: `reel-${matchId}-${playerId}`,
                matchId,
                playerId,
                status: "approved" as const,
                approvedAt: formattedTime,
                approvedBy: prev.coachName,
                weeklyRecapSummary:
                  recapNote ??
                  `${player?.name ?? "Player"} match highlights approved by coach.`,
              },
            ];

        return {
          ...prev,
          clips: updatedClips,
          reels: updatedReels,
        };
      });

      return {
        ok: true,
        message: `${player?.name ?? "Player"}'s reel approved and published to Parent View.`,
      };
    },
    [state.clips, state.players]
  );

  const resetDemoData = useCallback(() => {
    setState(INITIAL_SIDELINEREEL_STATE);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  const getClipsForReel = useCallback(
    (matchId: string, playerId: string) =>
      state.clips.filter(
        (c) =>
          c.matchId === matchId &&
          c.playerId === playerId &&
          c.status !== "removed"
      ),
    [state.clips]
  );

  const getReel = useCallback(
    (matchId: string, playerId: string) =>
      state.reels.find(
        (r) => r.matchId === matchId && r.playerId === playerId
      ),
    [state.reels]
  );

  const value = useMemo(
    () => ({
      state,
      isHydrated,
      reassignClipPlayer,
      markClipReviewed,
      removeClip,
      restoreClip,
      approveReel,
      resetDemoData,
      getClipsForReel,
      getReel,
    }),
    [
      state,
      isHydrated,
      reassignClipPlayer,
      markClipReviewed,
      removeClip,
      restoreClip,
      approveReel,
      resetDemoData,
      getClipsForReel,
      getReel,
    ]
  );

  return (
    <SidelineReelContext.Provider value={value}>
      {children}
    </SidelineReelContext.Provider>
  );
}

export function useSidelineReel() {
  const ctx = useContext(SidelineReelContext);
  if (!ctx) {
    throw new Error(
      "useSidelineReel must be used within a SidelineReelProvider"
    );
  }
  return ctx;
}
