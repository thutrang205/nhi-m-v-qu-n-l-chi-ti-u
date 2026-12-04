import { AnimatePresence, motion } from "motion/react";
import { AlertTriangle, CheckCircle2, Info, Star, X, XCircle } from "lucide-react";
import { MISSIONS, MISSION_ORDER } from "../data/missions";
import { GameProgress, MissionId } from "../types/game";
import { BadgeMedallion } from "./FoodIllustrations";

export function FeedbackPanel({
  status,
  message,
}: {
  status: "idle" | "success" | "error" | "info";
  message: string;
}) {
  if (status === "idle" || !message) return null;

  const styles =
    status === "success"
      ? "bg-[#E7FAF2] border-[#25A57A] text-[#115E44]"
      : status === "error"
      ? "bg-[#FFF1F2] border-[#E11D48] text-[#881337]"
      : "bg-[#EEF5FD] border-[#3D83D5] text-[#183B63]";

  const Icon =
    status === "success" ? CheckCircle2 : status === "error" ? XCircle : Info;

  return (
    <motion.div
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      className={`flex items-start gap-2.5 rounded-xl border-2 px-3.5 py-2.5 text-sm font-semibold ${styles}`}
      role="status"
    >
      <Icon className="h-5 w-5 shrink-0 mt-0.5" />
      <p className="leading-relaxed">{message}</p>
    </motion.div>
  );
}

export function RewardPanel({
  isOpen,
  onClose,
  progress,
}: {
  isOpen: boolean;
  onClose: () => void;
  progress: GameProgress;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B63]/50 p-4 backdrop-blur-xs"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-3xl border-2 border-[#183B63]/15 bg-[#FFF9EF] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#183B63]/10 pb-3">
              <div>
                <h2 className="font-display text-2xl font-black text-[#183B63]">
                  Bộ sưu tập Huy hiệu Math Family
                </h2>
                <p className="text-sm text-[#26364A]/75">
                  Hoàn thành từng nhiệm vụ cùng Bố để mở khóa toàn bộ 5 huy hiệu!
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Đóng bảng huy hiệu"
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#183B63] hover:bg-[#183B63]/10 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {MISSION_ORDER.map((id) => {
                const m = MISSIONS[id];
                const rec = progress.missions[id];
                return (
                  <div
                    key={id}
                    className={`flex items-center gap-3.5 rounded-2xl border p-3.5 ${
                      rec.completed
                        ? "border-[#25A57A]/35 bg-white"
                        : "border-[#183B63]/10 bg-white/60"
                    }`}
                  >
                    <BadgeMedallion
                      color={m.badge.color}
                      accentColor={m.badge.accentColor}
                      missionId={id}
                      unlocked={rec.completed}
                      size="md"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display text-base font-extrabold text-[#183B63] truncate">
                          {m.badge.name}
                        </h3>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3].map((s) => (
                            <Star
                              key={s}
                              className={`h-3.5 w-3.5 ${
                                s <= rec.stars
                                  ? "fill-[#FFD36A] text-[#D49A2A]"
                                  : "text-[#183B63]/20"
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-[#26364A]/75 mt-0.5">
                        {rec.completed
                          ? m.badge.description
                          : `Chưa mở khóa · Hoàn thành Nhiệm vụ ${id}: ${m.title}`}
                      </p>
                      {rec.completed && (
                        <p className="mt-1 text-[11px] font-bold text-[#25A57A]">
                          +{rec.xpEarned} XP{" "}
                          {rec.viewedSolution ? "· Đã xem lời giải hỗ trợ" : "· Tự giải xuất sắc"}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel,
  onConfirm,
  onCancel,
}: {
  isOpen: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B63]/55 p-4 backdrop-blur-xs"
          onClick={onCancel}
        >
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.94, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border-2 border-[#FF9C66]/40 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#FFF1E6] text-[#D16834]">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <div>
                <h3 className="font-display text-xl font-black text-[#183B63]">{title}</h3>
                <p className="mt-1 text-sm text-[#26364A]/80 leading-relaxed">{message}</p>
              </div>
            </div>
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={onCancel}
                className="rounded-xl border border-[#183B63]/20 bg-white px-4 py-2 text-sm font-bold text-[#183B63] hover:bg-[#FFF9EF] cursor-pointer"
              >
                Hủy bỏ
              </button>
              <button
                type="button"
                onClick={onConfirm}
                className="mf-btn-orange rounded-xl px-4 py-2 text-sm font-extrabold cursor-pointer"
              >
                {confirmLabel}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function MissionCompleteBanner({
  missionId,
  stars,
  xpEarned,
  isFirstCompletion,
  onNextMission,
  onBackMap,
}: {
  missionId: MissionId;
  stars: number;
  xpEarned: number;
  isFirstCompletion: boolean;
  onNextMission: () => void;
  onBackMap: () => void;
}) {
  const m = MISSIONS[missionId];
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-2xl border-2 border-[#25A57A] bg-gradient-to-br from-[#E7FAF2] to-white p-5 shadow-lg"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BadgeMedallion
            color={m.badge.color}
            accentColor={m.badge.accentColor}
            missionId={missionId}
            unlocked={true}
            size="lg"
          />
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wide text-[#25A57A]">
              Hoàn thành Nhiệm vụ {missionId}
            </p>
            <h3 className="font-display text-xl font-black text-[#183B63]">
              Nhận {m.badge.title}!
            </h3>
            <div className="mt-1 flex items-center gap-3 text-sm font-bold text-[#183B63]">
              <span className="inline-flex items-center gap-1">
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`h-4 w-4 ${
                      s <= stars ? "fill-[#FFD36A] text-[#D49A2A]" : "text-[#183B63]/20"
                    }`}
                  />
                ))}
              </span>
              <span>
                {isFirstCompletion
                  ? `+${xpEarned} XP`
                  : "Chế độ ôn tập (không cộng trùng XP)"}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={onBackMap}
            className="rounded-xl border border-[#183B63]/20 bg-white px-4 py-2.5 text-sm font-bold text-[#183B63] hover:bg-[#FFF9EF] cursor-pointer whitespace-nowrap"
          >
            Về bản đồ
          </button>
          <button
            type="button"
            onClick={onNextMission}
            className="mf-btn-primary rounded-xl px-5 py-2.5 text-sm font-extrabold cursor-pointer whitespace-nowrap"
          >
            {missionId < 5 ? `Đến Nhiệm vụ ${missionId + 1}` : "Xem tổng kết bữa tiệc"}
          </button>
        </div>
      </div>
    </motion.div>
  );
}
