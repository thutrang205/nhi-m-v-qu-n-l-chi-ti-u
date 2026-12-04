import { AlertTriangle, Calculator, Gift, Lock, Play, Receipt, ShoppingCart, Sparkles, Star, Trophy } from "lucide-react";
import { MISSIONS, MISSION_ORDER } from "../data/missions";
import { isMissionUnlocked } from "../services/progressService";
import { GameProgress, MissionId } from "../types/game";
import { DadCharacter } from "./DadCharacter";

interface MissionMapProps {
  progress: GameProgress;
  onSelectMission: (id: MissionId) => void;
  onOpenSummary: () => void;
  onOpenPractice: () => void;
  onDadClick: () => void;
}

const CARD_THEMES: Record<
  MissionId,
  {
    bg: string;
    border: string;
    badgeBg: string;
    icon: typeof Receipt;
  }
> = {
  1: {
    bg: "from-[#DCEEFF] to-[#B7DAFF]",
    border: "border-[#3D83D5]",
    badgeBg: "bg-[#3D83D5]",
    icon: Receipt,
  },
  2: {
    bg: "from-[#DFF7EC] to-[#BCE9D9]",
    border: "border-[#25A57A]",
    badgeBg: "bg-[#25A57A]",
    icon: Calculator,
  },
  3: {
    bg: "from-[#EFEAFF] to-[#DDD1FF]",
    border: "border-[#7C5CE6]",
    badgeBg: "bg-[#7C5CE6]",
    icon: AlertTriangle,
  },
  4: {
    bg: "from-[#FFF0DB] to-[#FFD9AC]",
    border: "border-[#E8873E]",
    badgeBg: "bg-[#E8873E]",
    icon: ShoppingCart,
  },
  5: {
    bg: "from-[#FFE5EE] to-[#FFC4D8]",
    border: "border-[#D84D7E]",
    badgeBg: "bg-[#D84D7E]",
    icon: Gift,
  },
};

export function MissionMap({
  progress,
  onSelectMission,
  onOpenSummary,
  onOpenPractice,
  onDadClick,
}: MissionMapProps) {
  const completedCount = MISSION_ORDER.filter((id) => progress.missions[id].completed).length;
  const allCompleted = completedCount === 5;
  const nextMissionId =
    MISSION_ORDER.find((id) => isMissionUnlocked(progress, id) && !progress.missions[id].completed) || 1;

  return (
    <div className="relative h-full w-full overflow-y-auto lg:overflow-hidden">
      {/* Full-bleed Cozy Family Scene Background */}
      <img
        src={MISSIONS[1].backgroundImage}
        alt="Bối cảnh gia đình Math Family"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#183B63]/45 via-[#FFF9EF]/55 to-[#FFF9EF]/75" />

      {/* 2-Column Parallel Full-Screen Layout: 32% Dad Left | 68% Mission Board Right */}
      <div className="relative z-10 mx-auto grid h-full max-w-[1440px] gap-4 px-4 sm:px-6 py-4 lg:grid-cols-12 items-center">
        {/* LEFT COLUMN (33%): Dad standing directly in scene with speech bubble */}
        <div className="lg:col-span-4 h-full flex flex-col justify-end items-center relative">
          <div className="mb-2 max-w-xs rounded-2xl border-2 border-white bg-white/95 px-4 py-2.5 text-sm font-bold text-[#183B63] shadow-lg text-center">
            {allCompleted
              ? "Tuyệt vời! Con đã cùng Bố hoàn thành cả 5 nhiệm vụ để chuẩn bị bữa tiệc gia đình rồi!"
              : "Cùng Bố hoàn thành 5 nhiệm vụ để chuẩn bị một bữa tiệc thật tuyệt nhé!"}
          </div>
          <DadCharacter expression="idle" onClick={onDadClick} size="scene" />
        </div>

        {/* RIGHT COLUMN (67%): Frosted Mission Map Board */}
        <div className="lg:col-span-8 flex flex-col justify-center gap-4 rounded-3xl border-2 border-white/85 bg-[#FFF9EF]/92 p-5 shadow-2xl backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-[#3D83D5]">
                Bản đồ hành trình · Đã xong {completedCount}/5 nhiệm vụ
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-black text-[#183B63]">
                Cùng Bố giải toán, chuẩn bị tiệc nhé!
              </h1>
            </div>

            <button
              type="button"
              onClick={onOpenPractice}
              className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#3D83D5]/30 bg-white px-3.5 py-2 text-xs font-extrabold text-[#183B63] hover:border-[#3D83D5] cursor-pointer whitespace-nowrap"
            >
              <Sparkles className="h-4 w-4 text-[#3D83D5]" />
              <span>Luyện tập thêm</span>
            </button>
          </div>

          {/* 5-node Milestone Track */}
          <div className="flex items-center justify-between gap-1 rounded-2xl bg-white/90 px-4 py-2.5 border border-[#183B63]/10">
            {MISSION_ORDER.map((id, idx) => {
              const rec = progress.missions[id];
              const unlocked = isMissionUnlocked(progress, id);
              const isCurrent = id === nextMissionId && !allCompleted;
              return (
                <div key={id} className="flex flex-1 items-center">
                  <button
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && onSelectMission(id)}
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 font-display text-xs font-black ${
                      rec.completed
                        ? "border-[#D49A2A] bg-[#FFD36A] text-[#183B63] cursor-pointer"
                        : isCurrent
                        ? "border-[#3D83D5] bg-[#3D83D5] text-white cursor-pointer"
                        : unlocked
                        ? "border-[#3D83D5]/40 bg-white text-[#183B63] cursor-pointer"
                        : "border-[#CBD5E1] bg-[#E2E8F0] text-[#64748B] cursor-not-allowed"
                    }`}
                  >
                    {rec.completed ? "★" : unlocked ? id : <Lock className="h-3 w-3" />}
                  </button>
                  {idx < MISSION_ORDER.length - 1 && (
                    <div className="mx-1.5 h-1.5 flex-1 rounded-full bg-[#E2E8F0] overflow-hidden">
                      <div
                        className={`h-full ${rec.completed ? "w-full bg-[#FFD36A]" : "w-0"}`}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* 5 Vertical Game Cards */}
          <div className="grid gap-3 grid-cols-2 sm:grid-cols-3 md:grid-cols-5">
            {MISSION_ORDER.map((id) => {
              const m = MISSIONS[id];
              const rec = progress.missions[id];
              const unlocked = isMissionUnlocked(progress, id);
              const theme = CARD_THEMES[id];
              const Icon = theme.icon;

              return (
                <button
                  key={id}
                  type="button"
                  disabled={!unlocked}
                  onClick={() => unlocked && onSelectMission(id)}
                  className={`flex flex-col items-center justify-between rounded-2xl border-3 p-2.5 text-center transition-transform duration-150 ${
                    unlocked
                      ? `bg-gradient-to-b ${theme.bg} ${theme.border} shadow-[0_5px_0_rgba(24,59,99,0.14)] hover:-translate-y-1 cursor-pointer`
                      : "border-[#CBD5E1] bg-[#E9EEF5] opacity-75 cursor-not-allowed"
                  }`}
                >
                  <div className="relative w-full h-16 overflow-hidden rounded-xl border border-white/80 bg-white">
                    <img
                      src={m.backgroundImage}
                      alt={m.title}
                      referrerPolicy="no-referrer"
                      className={`h-full w-full object-cover ${unlocked ? "" : "grayscale opacity-65"}`}
                    />
                    <div className="absolute inset-0 bg-[#183B63]/20 flex items-center justify-center">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-xl text-white shadow ${
                          unlocked ? theme.badgeBg : "bg-[#64748B]"
                        }`}
                      >
                        {unlocked ? <Icon className="h-4 w-4" /> : <Lock className="h-4 w-4" />}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`-mt-2.5 relative z-10 inline-flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-[11px] font-black text-white shadow ${
                      unlocked ? theme.badgeBg : "bg-[#64748B]"
                    }`}
                  >
                    {id}
                  </span>

                  <h2 className="mt-1 font-display text-xs sm:text-sm font-black text-[#183B63] leading-snug">
                    {m.title}
                  </h2>

                  <div className="mt-1.5 flex items-center justify-center gap-0.5">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= rec.stars
                            ? "fill-[#FFD36A] text-[#C58822]"
                            : "text-[#183B63]/20"
                        }`}
                      />
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="flex justify-end">
            {allCompleted ? (
              <button
                type="button"
                onClick={onOpenSummary}
                className="mf-btn-gold inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-black cursor-pointer"
              >
                <Trophy className="h-4 w-4" />
                <span>Xem tổng kết & Danh hiệu</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onSelectMission(nextMissionId)}
                className="mf-btn-gold inline-flex items-center gap-2 rounded-2xl px-6 py-2.5 text-sm font-black cursor-pointer"
              >
                <Play className="h-4 w-4 fill-[#183B63]" />
                <span>Chơi ngay Nhiệm vụ {nextMissionId}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
