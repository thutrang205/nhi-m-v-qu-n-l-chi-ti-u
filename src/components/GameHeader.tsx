import { ArrowLeft, Award, Lock, RotateCcw, Star, Trophy } from "lucide-react";
import { MISSIONS, MISSION_ORDER } from "../data/missions";
import { getPlayerLevel, isMissionUnlocked } from "../services/progressService";
import { GameProgress, MissionId, ScreenView } from "../types/game";
import { MathFamilyLogo } from "./FoodIllustrations";

interface GameHeaderProps {
  screen: ScreenView;
  activeMissionId: MissionId;
  progress: GameProgress;
  onGoMap: () => void;
  onOpenRewards: () => void;
  onRequestReset: () => void;
  onSelectMission: (id: MissionId) => void;
}

/**
 * Khu vực A – Thanh điều hướng gọn gàng phía trên (~52px), nhất quán ở mọi màn.
 */
export function GameHeader({
  screen,
  activeMissionId,
  progress,
  onGoMap,
  onOpenRewards,
  onRequestReset,
  onSelectMission,
}: GameHeaderProps) {
  const totalStars = MISSION_ORDER.reduce((sum, id) => sum + progress.missions[id].stars, 0);
  const completedCount = MISSION_ORDER.filter((id) => progress.missions[id].completed).length;
  const level = getPlayerLevel(progress.totalXp);

  return (
    <header className="shrink-0 z-30 h-14 border-b border-[#183B63]/12 bg-white/94 backdrop-blur-md shadow-xs">
      <div className="mx-auto flex h-full max-w-[1440px] items-center justify-between gap-3 px-4 sm:px-6">
        {/* Left: Back to Map or Brand */}
        <div className="flex items-center gap-2.5 shrink-0">
          {screen === "mission" || screen === "summary" ? (
            <button
              type="button"
              onClick={onGoMap}
              className="mf-btn-primary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-extrabold cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Bản đồ</span>
            </button>
          ) : (
            <MathFamilyLogo size="sm" />
          )}
        </div>

        {/* Center: 5-Mission Status Track (NV 1..5 with stars/locks) */}
        <nav aria-label="Tiến trình 5 nhiệm vụ" className="hidden md:flex items-center gap-1.5">
          {MISSION_ORDER.map((id) => {
            const rec = progress.missions[id];
            const unlocked = isMissionUnlocked(progress, id);
            const isCurrent = screen === "mission" && activeMissionId === id;
            const m = MISSIONS[id];

            return (
              <button
                key={id}
                type="button"
                disabled={!unlocked}
                onClick={() => unlocked && onSelectMission(id)}
                title={`Nhiệm vụ ${id}: ${m.title}`}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-extrabold transition-all whitespace-nowrap shrink-0 ${
                  isCurrent
                    ? "border-[#183B63] bg-[#3D83D5] text-white shadow-sm"
                    : rec.completed
                    ? "border-[#25A57A]/40 bg-[#E7FAF2] text-[#183B63] hover:bg-[#BCE9D9] cursor-pointer"
                    : unlocked
                    ? "border-[#3D83D5]/35 bg-[#FFF9EF] text-[#183B63] hover:border-[#3D83D5] cursor-pointer"
                    : "border-[#CBD5E1] bg-[#F1F5F9] text-[#64748B] cursor-not-allowed"
                }`}
              >
                <span>NV {id}</span>
                {unlocked ? (
                  <span className="inline-flex items-center gap-0.5 text-[11px]">
                    {[1, 2, 3].map((s) => (
                      <Star
                        key={s}
                        className={`h-3 w-3 ${
                          s <= rec.stars
                            ? "fill-[#FFD36A] text-[#C58822]"
                            : isCurrent
                            ? "text-white/45"
                            : "text-[#183B63]/20"
                        }`}
                      />
                    ))}
                  </span>
                ) : (
                  <Lock className="h-3 w-3 opacity-60" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Stars, XP, Level, Badges, Reset */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-2 rounded-full bg-[#FFF9EF] border border-[#FFD36A] px-3 py-1 text-xs font-extrabold text-[#183B63] tabular-nums">
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Star className="h-3.5 w-3.5 fill-[#FFD36A] text-[#C58822]" />
              {totalStars}/15
            </span>
            <span className="text-[#183B63]/25" aria-hidden="true">
              ·
            </span>
            <span className="inline-flex items-center gap-1 whitespace-nowrap">
              <Trophy className="h-3.5 w-3.5 text-[#3D83D5]" />
              {progress.totalXp} XP · Cấp {level}
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenRewards}
            className="mf-btn-gold inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-black cursor-pointer whitespace-nowrap"
          >
            <Award className="h-3.5 w-3.5" />
            <span>Huy hiệu ({completedCount}/5)</span>
          </button>

          <button
            type="button"
            onClick={onRequestReset}
            title="Chơi lại từ đầu"
            aria-label="Chơi lại từ đầu"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#183B63]/15 bg-white text-[#26364A]/70 hover:text-[#D84D7E] hover:border-[#D84D7E]/40 transition-colors cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
}
