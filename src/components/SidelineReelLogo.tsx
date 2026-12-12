import React from "react";

interface SidelineReelLogoProps {
  variant?: "dark" | "light";
  compact?: boolean;
}

export function SidelineReelLogo({
  variant = "dark",
  compact = false,
}: SidelineReelLogoProps) {
  const isDarkBg = variant === "dark";

  return (
    <div className="flex items-center gap-3 select-none">
      {/* Custom Sports-Tech SVG Emblem: Shield + Pitch + Play Aperture */}
      <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#10B981] via-[#059669] to-[#0B1F3A] p-[1.5px] shadow-md">
        <div className="flex h-full w-full items-center justify-center rounded-[10px] bg-[#07142B]">
          <svg
            viewBox="0 0 24 24"
            className="h-5 w-5"
            fill="none"
            aria-hidden="true"
          >
            {/* Pitch sideline frame */}
            <rect
              x="3"
              y="4.5"
              width="18"
              height="15"
              rx="2.5"
              stroke="#38BDF8"
              strokeOpacity="0.45"
              strokeWidth="1.5"
            />
            <line
              x1="12"
              y1="4.5"
              x2="12"
              y2="19.5"
              stroke="#38BDF8"
              strokeOpacity="0.3"
              strokeWidth="1.2"
            />
            {/* Electric green play reel triangle */}
            <path
              d="M9.5 8.5L16 12L9.5 15.5V8.5Z"
              fill="#22C55E"
            />
          </svg>
        </div>
      </div>

      {!compact && (
        <div className="leading-none">
          <div
            className={`text-[15px] font-bold tracking-tight ${
              isDarkBg ? "text-white" : "text-[#0B1F3A]"
            }`}
          >
            Sideline
            <span className={isDarkBg ? "text-emerald-400" : "text-emerald-600"}>
              Reel
            </span>
          </div>
          <div
            className={`mt-0.5 text-[10px] font-semibold uppercase tracking-widest ${
              isDarkBg ? "text-slate-400" : "text-slate-500"
            }`}
          >
            Smart Highlight Review
          </div>
        </div>
      )}
    </div>
  );
}
