import React from "react";

export function MathFamilyLogo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const scale = size === "sm" ? "text-lg" : size === "lg" ? "text-3xl sm:text-4xl" : "text-xl";
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#3D83D5] to-[#183B63] text-white shadow-[0_3px_0_#102947]">
        <svg viewBox="0 0 36 36" className="h-6 w-6" aria-hidden="true">
          <path
            d="M18 5L5 16h4v13h7v-8h4v8h7V16h4L18 5z"
            fill="#FFD36A"
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <text
            x="18"
            y="18.5"
            textAnchor="middle"
            fill="#183B63"
            fontSize="9"
            fontWeight="900"
            fontFamily="Nunito, sans-serif"
          >
            x,y
          </text>
        </svg>
      </div>
      <div className="leading-tight">
        <span className={`font-display font-black tracking-tight text-[#183B63] ${scale}`}>
          Math <span className="text-[#3D83D5]">Family</span>
        </span>
      </div>
    </div>
  );
}

export function ChickenSvg({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="chickenGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#FFE1A8" />
          <stop offset="65%" stopColor="#F2A65A" />
          <stop offset="100%" stopColor="#C9742D" />
        </radialGradient>
      </defs>
      <ellipse cx="32" cy="52" rx="22" ry="6" fill="#183B63" opacity="0.12" />
      <path d="M46 28c6-5 12-2 11 4s-7 7-11 4z" fill="#FFF4E4" stroke="#D9C3A8" strokeWidth="2" />
      <circle cx="54" cy="27" r="3" fill="#FFF4E4" stroke="#D9C3A8" strokeWidth="1.5" />
      <circle cx="56" cy="32" r="3" fill="#FFF4E4" stroke="#D9C3A8" strokeWidth="1.5" />
      <path
        d="M12 36c0-11 9-18 20-18s19 6 19 16c0 9-9 15-20 15-10 0-19-5-19-13z"
        fill="url(#chickenGrad)"
        stroke="#A4571D"
        strokeWidth="2"
      />
      <ellipse cx="26" cy="28" rx="7" ry="3.5" transform="rotate(-15 26 28)" fill="#FFF2D6" opacity="0.45" />
    </svg>
  );
}

export function VeggieSvg({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="32" cy="53" rx="21" ry="5.5" fill="#183B63" opacity="0.12" />
      <path
        d="M18 36c-3-9 4-19 13-19 9 0 16 10 13 19-2 8-24 8-26 0z"
        fill="#53B877"
        stroke="#277C47"
        strokeWidth="2"
      />
      <path d="M23 32c2-7 13-7 15 0" fill="none" stroke="#BCE9D9" strokeWidth="2.5" strokeLinecap="round" />
      <path
        d="M35 30l14-10c3-2 6 1 4 5L40 42c-3 3-8-2-5-12z"
        fill="#FF8642"
        stroke="#C4531A"
        strokeWidth="2"
      />
      <path d="M48 18c2-4 6-6 9-5-1 3-3 5-6 6" fill="#46A768" stroke="#277C47" strokeWidth="1.5" />
    </svg>
  );
}

export function FishSvg({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="fishGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#6EC1F8" />
          <stop offset="100%" stopColor="#2E74C9" />
        </linearGradient>
      </defs>
      <ellipse cx="32" cy="52" rx="20" ry="5" fill="#183B63" opacity="0.12" />
      <path d="M45 32l12-10v20L45 32z" fill="#3D83D5" stroke="#183B63" strokeWidth="2" strokeLinejoin="round" />
      <path
        d="M10 32c6-11 22-14 36-3 3 2 3 4 0 6-14 11-30 8-36-3z"
        fill="url(#fishGrad)"
        stroke="#183B63"
        strokeWidth="2"
      />
      <path d="M26 22l5-6 4 6" fill="#9BD7FF" stroke="#183B63" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="19" cy="30" r="2.8" fill="#FFFFFF" />
      <circle cx="18.5" cy="30" r="1.4" fill="#183B63" />
      <path d="M27 28c2 2 2 6 0 8" fill="none" stroke="#BCE9D9" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

export function PorkSvg({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="32" cy="52" rx="20" ry="5" fill="#183B63" opacity="0.12" />
      <path
        d="M14 30c0-9 10-15 22-14 10 1 16 7 15 16-1 9-9 15-21 15-10 0-16-7-16-17z"
        fill="#F48A95"
        stroke="#B94B5A"
        strokeWidth="2"
      />
      <path
        d="M18 32c2-7 11-11 19-9 7 1 10 5 9 10-2 7-11 9-19 8-6-1-10-4-9-9z"
        fill="#E05C6D"
      />
      <circle cx="38" cy="31" r="4.5" fill="#FFE8EA" stroke="#B94B5A" strokeWidth="1.5" />
      <path d="M22 28c4-3 9-3 12-1" fill="none" stroke="#FFD6DB" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export function CakeSvg({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="32" cy="54" rx="20" ry="5" fill="#183B63" opacity="0.12" />
      <rect x="14" y="30" width="36" height="19" rx="4" fill="#FFD36A" stroke="#C58822" strokeWidth="2" />
      <path d="M14 34c4 4 8 0 12 3s8-3 12 1 8-2 12 1v-9H14v4z" fill="#FFF9EF" stroke="#D9C3A8" strokeWidth="1.5" />
      <rect x="30" y="15" width="4" height="12" rx="1.5" fill="#FF9C66" stroke="#C4531A" strokeWidth="1.5" />
      <path d="M32 8c3 3 3 6 0 7-3-1-3-4 0-7z" fill="#FFD36A" stroke="#E0811B" strokeWidth="1.5" />
      <circle cx="24" cy="28" r="3" fill="#E94E77" />
      <circle cx="40" cy="28" r="3" fill="#E94E77" />
    </svg>
  );
}

export function WaterBottleSvg({ className = "w-12 h-12" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <ellipse cx="32" cy="55" rx="14" ry="4.5" fill="#183B63" opacity="0.12" />
      <rect x="26" y="10" width="12" height="6" rx="2" fill="#3D83D5" stroke="#183B63" strokeWidth="2" />
      <path
        d="M25 16h14l4 8v25c0 3-2 5-5 5H26c-3 0-5-2-5-5V24l4-8z"
        fill="#BCE9D9"
        stroke="#1E7B62"
        strokeWidth="2"
      />
      <rect x="21" y="30" width="22" height="12" fill="#3D83D5" />
      <path d="M27 36h10" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M26 23v22" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55" />
    </svg>
  );
}

export function BadgeMedallion({
  color,
  accentColor,
  missionId,
  unlocked,
  size = "md",
}: {
  color: string;
  accentColor: string;
  missionId: number;
  unlocked: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const dims = size === "sm" ? "w-11 h-11" : size === "lg" ? "w-20 h-20" : "w-14 h-14";
  return (
    <div
      className={`relative inline-flex items-center justify-center rounded-2xl border-2 transition-transform ${dims} ${
        unlocked ? "shadow-md" : "opacity-45 grayscale"
      }`}
      style={{
        backgroundColor: unlocked ? accentColor : "#E5E9F0",
        borderColor: unlocked ? color : "#CBD5E1",
      }}
    >
      <svg viewBox="0 0 40 40" className="w-3/4 h-3/4" aria-hidden="true">
        <circle cx="20" cy="18" r="12" fill={unlocked ? color : "#94A3B8"} />
        <circle cx="20" cy="18" r="8.5" fill="#FFFFFF" opacity="0.24" />
        <path d="M15 28l-3 9 8-4 8 4-3-9" fill={unlocked ? color : "#94A3B8"} opacity="0.85" />
        <text
          x="20"
          y="22"
          textAnchor="middle"
          fill="#FFFFFF"
          fontSize="11"
          fontWeight="900"
          fontFamily="Nunito, sans-serif"
        >
          {missionId}
        </text>
      </svg>
    </div>
  );
}
