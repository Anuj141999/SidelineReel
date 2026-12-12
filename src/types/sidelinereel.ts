export type ClipStatus = "pending" | "reviewed" | "removed";

export type ReelStatus = "pending_review" | "approved";

export type HighlightEventType =
  | "Goal"
  | "Assist"
  | "Shot on Target"
  | "Key Pass"
  | "Dribble Run"
  | "Interception"
  | "Tackle"
  | "Set Piece";

export interface Player {
  id: string;
  name: string;
  jerseyNumber: number;
  position: string;
  parentName: string;
  avatarInitials: string;
  avatarUrl: string;
  accentColor: string;
}

export interface Match {
  id: string;
  homeTeam: string;
  awayTeam: string;
  homeScore: number;
  awayScore: number;
  date: string;
  venue: string;
  competition: string;
  matchday: string;
  footageDuration: string;
  coverImageUrl: string;
  processingStatus: "Simulated AI Ready" | "Published";
}

export interface HighlightClip {
  id: string;
  matchId: string;
  playerId: string;
  title: string;
  eventType: HighlightEventType;
  timestamp: string; // e.g., "14:22"
  durationSeconds: number; // e.g., 14
  status: ClipStatus;
  aiConfidence: number; // simulated confidence 0-100
  originalAiPlayerId: string;
  thumbnailUrl: string;
  coachNote?: string;
  // Coordinates for simulated pitch playback (0-100 normalized pitch)
  simulation: {
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    actionLabel: string;
  };
}

export interface PlayerReel {
  id: string;
  matchId: string;
  playerId: string;
  status: ReelStatus;
  approvedAt?: string;
  approvedBy?: string;
  weeklyRecapSummary: string;
}

export interface SidelineReelState {
  teamName: string;
  coachName: string;
  players: Player[];
  matches: Match[];
  clips: HighlightClip[];
  reels: PlayerReel[];
}
