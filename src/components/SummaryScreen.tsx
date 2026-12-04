import { useState } from "react";
import { Award, CheckCircle2, RotateCcw, Sparkles, Star, Trophy } from "lucide-react";
import { MISSIONS, MISSION_ORDER, TREASURE_CHEST_IMAGE } from "../data/missions";
import { fetchVerifiedPracticeProblem } from "../services/aiService";
import { parseNumericInput } from "../services/validationService";
import { GameProgress, VerifiedPracticeProblem } from "../types/game";
import { useTransparentCutout } from "./CutoutImage";
import { DadCharacter } from "./DadCharacter";
import { BadgeMedallion } from "./FoodIllustrations";
import { MathExpression } from "./MathExpression";
import { FeedbackPanel } from "./SharedModals";

interface SummaryScreenProps {
  progress: GameProgress;
  onBackToMap: () => void;
  onRequestReset: () => void;
}

const PRACTICED_SKILLS = [
  "Nhận diện hai đại lượng chưa biết và đặt ẩn x, y phù hợp",
  "Thiết lập hệ phương trình từ hóa đơn và ràng buộc ngân sách",
  "Giải hệ bằng phương pháp thế và cộng đại số",
  "Phát hiện, phân loại và sửa lỗi biến đổi đại số",
  "Kiểm tra nghiệm thập phân đối chiếu điều kiện thực tế",
];

export function SummaryScreen({
  progress,
  onBackToMap,
  onRequestReset,
}: SummaryScreenProps) {
  const chestCutout = useTransparentCutout(TREASURE_CHEST_IMAGE, 48);
  const completedCount = MISSION_ORDER.filter((id) => progress.missions[id].completed).length;
  const totalStars = MISSION_ORDER.reduce((sum, id) => sum + progress.missions[id].stars, 0);
  const totalHints = MISSION_ORDER.reduce((sum, id) => sum + progress.missions[id].hintsUsed, 0);
  const independentCount = MISSION_ORDER.filter(
    (id) => progress.missions[id].completed && !progress.missions[id].viewedSolution
  ).length;

  return (
    <div className="relative h-full w-full overflow-y-auto lg:overflow-hidden">
      <img
        src={MISSIONS[5].backgroundImage}
        alt="Phòng tiệc gia đình hoàn tất"
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-r from-[#183B63]/45 via-[#FFF9EF]/45 to-[#FFF9EF]/65" />

      {/* Consistent 2-Column Layout: Left Dad | Right Summary Board */}
      <div className="relative z-10 mx-auto grid h-full max-w-[1440px] gap-4 px-4 sm:px-6 py-4 lg:grid-cols-12 items-center">
        <div className="lg:col-span-4 h-full flex flex-col justify-end items-center">
          <div className="mb-2 max-w-xs rounded-2xl border-2 border-white bg-white/95 px-4 py-2.5 text-sm font-bold text-[#183B63] shadow-lg text-center">
            “Chúc mừng con đã hoàn thành mọi thử thách! Bố tự hào về trí tuệ của con lắm!”
          </div>
          <DadCharacter expression="celebrating" size="scene" />
        </div>

        <div className="lg:col-span-8 flex flex-col justify-between gap-3.5 rounded-3xl border-2 border-white/85 bg-[#FFF9EF]/94 p-5 shadow-2xl backdrop-blur-md">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#183B63]/10 pb-3">
            <div>
              <p className="text-xs font-black uppercase tracking-wider text-[#D84D7E]">
                Tổng kết hành trình Math Family
              </p>
              <h1 className="font-display text-2xl sm:text-3xl font-black text-[#183B63]">
                BẬC THẦY GIẢI MÃ TOÁN HỌC
              </h1>
            </div>
            <img
              src={chestCutout}
              alt="Hộp kho báu đã mở"
              className="h-16 w-16 object-contain drop-shadow-md"
            />
          </div>

          {/* 4 Summary Metrics */}
          <div className="grid gap-2.5 grid-cols-2 sm:grid-cols-4">
            {[
              { label: "Nhiệm vụ", value: `${completedCount}/5`, icon: CheckCircle2, color: "#25A57A" },
              { label: "Tổng sao", value: `${totalStars}/15 ★`, icon: Star, color: "#D49A2A" },
              { label: "Kinh nghiệm", value: `${progress.totalXp} XP`, icon: Trophy, color: "#3D83D5" },
              { label: "Tự giải", value: `${independentCount}/5`, icon: Award, color: "#D84D7E" },
            ].map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.label} className="rounded-2xl bg-white p-3 border border-[#183B63]/10 flex items-center gap-2.5">
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white"
                    style={{ backgroundColor: stat.color }}
                  >
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="text-[11px] font-bold text-[#26364A]/70">{stat.label}</p>
                    <p className="font-display text-base font-black text-[#183B63] tabular-nums">
                      {stat.value}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Badges + Skills Split */}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="rounded-2xl bg-white p-3.5 border border-[#183B63]/10 space-y-2">
              <h2 className="font-display text-sm font-black text-[#183B63]">
                5 Huy hiệu đã đạt (Gợi ý đã dùng: {totalHints})
              </h2>
              <div className="grid grid-cols-2 gap-2">
                {MISSION_ORDER.map((id) => {
                  const m = MISSIONS[id];
                  const rec = progress.missions[id];
                  return (
                    <div key={id} className="flex items-center gap-2 rounded-xl bg-[#FFF9EF] p-2">
                      <BadgeMedallion
                        color={m.badge.color}
                        accentColor={m.badge.accentColor}
                        missionId={id}
                        unlocked={rec.completed}
                        size="sm"
                      />
                      <div className="min-w-0">
                        <p className="text-xs font-black text-[#183B63] truncate">{m.badge.name}</p>
                        <p className="text-[11px] text-[#26364A]/70">{rec.stars}★ · {rec.xpEarned} XP</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-white p-3.5 border border-[#183B63]/10 space-y-2">
              <h2 className="font-display text-sm font-black text-[#183B63]">
                Kỹ năng Toán học đã thực hành
              </h2>
              <ul className="space-y-1.5 text-xs text-[#26364A]">
                {PRACTICED_SKILLS.map((skill) => (
                  <li key={skill} className="flex items-start gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#25A57A] shrink-0 mt-0.5" />
                    <span>{skill}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={onRequestReset}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#183B63]/20 bg-white px-4 py-2 text-xs font-extrabold text-[#183B63] hover:text-[#D84D7E] cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Chơi lại từ đầu</span>
            </button>
            <button
              type="button"
              onClick={onBackToMap}
              className="mf-btn-primary rounded-xl px-5 py-2 text-xs sm:text-sm font-black cursor-pointer"
            >
              Về bản đồ nhiệm vụ
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function VerifiedPracticeModal({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  const [problem, setProblem] = useState<VerifiedPracticeProblem | null>(null);
  const [loading, setLoading] = useState(false);
  const [ansX, setAnsX] = useState("");
  const [ansY, setAnsY] = useState("");
  const [feedback, setFeedback] = useState<{
    status: "idle" | "success" | "error" | "info";
    message: string;
  }>({ status: "idle", message: "" });

  if (!isOpen) return null;

  const loadNewProblem = async () => {
    setLoading(true);
    setFeedback({ status: "idle", message: "" });
    setAnsX("");
    setAnsY("");
    try {
      const p = await fetchVerifiedPracticeProblem("mua sắm chuẩn bị tiệc gia đình");
      setProblem(p);
    } catch (err) {
      setFeedback({
        status: "error",
        message: err instanceof Error ? err.message : "Không thể tạo bài mới.",
      });
    } finally {
      setLoading(false);
    }
  };

  const checkPracticeAnswer = () => {
    if (!problem) return;
    const xVal = parseNumericInput(ansX);
    const yVal = parseNumericInput(ansY);
    if (xVal === null || yVal === null) {
      setFeedback({ status: "error", message: "Con nhập số nguyên dương cho cả x và y nhé." });
      return;
    }
    if (xVal === problem.solX && yVal === problem.solY) {
      setFeedback({
        status: "success",
        message: `Chính xác! ${problem.itemA} giá ${problem.solX} ${problem.unit}, ${problem.itemB} giá ${problem.solY} ${problem.unit}.`,
      });
    } else {
      setFeedback({
        status: "error",
        message: `Thử lại với (${xVal}; ${yVal}): ${problem.a1}·${xVal} + ${problem.b1}·${yVal} = ${
          problem.a1 * xVal + problem.b1 * yVal
        } (cần ${problem.c1}). Con tính lại nhé!`,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#183B63]/55 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-3xl border-2 border-[#3D83D5]/30 bg-[#FFF9EF] p-6 shadow-2xl space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#183B63]/10 pb-3">
          <div>
            <h2 className="font-display text-xl font-black text-[#183B63]">
              Luyện tập thêm cùng Bố
            </h2>
            <p className="text-xs text-[#26364A]/75">
              Bài toán mới được kiểm chứng nghiệm duy nhất trước khi hiển thị.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#183B63] border border-[#183B63]/15 cursor-pointer"
          >
            Đóng
          </button>
        </div>

        {!problem ? (
          <div className="text-center py-6 space-y-3">
            <p className="text-sm text-[#26364A]/85">
              Con muốn Bố ra thêm một tình huống mua sắm gia đình mới để thử sức không?
            </p>
            <button
              type="button"
              disabled={loading}
              onClick={loadNewProblem}
              className="mf-btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-extrabold cursor-pointer"
            >
              <Sparkles className="h-4 w-4" />
              <span>{loading ? "Bố đang soạn bài..." : "Tạo bài toán luyện tập mới"}</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-2xl bg-white p-4 border border-[#183B63]/12 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-black text-[#183B63]">
                  {problem.title}
                </h3>
                {problem.source === "demo" && (
                  <span className="text-[11px] font-bold text-[#D16834]">Chế độ Demo</span>
                )}
              </div>
              <p className="text-sm text-[#26364A] leading-relaxed">{problem.story}</p>
              <p className="text-xs font-bold text-[#3D83D5]">
                Gọi x là giá {problem.itemA} ({problem.unit}), y là giá {problem.itemB} ({problem.unit}).
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                  Giá {problem.itemA} (<MathExpression latex="x" />):
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={ansX}
                  onChange={(e) => setAnsX(e.target.value)}
                  placeholder="Nhập x..."
                  className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 font-black text-[#183B63] tabular-nums"
                />
              </div>
              <div>
                <label className="block text-xs font-extrabold text-[#183B63] mb-1">
                  Giá {problem.itemB} (<MathExpression latex="y" />):
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={ansY}
                  onChange={(e) => setAnsY(e.target.value)}
                  placeholder="Nhập y..."
                  className="w-full rounded-xl border-2 border-[#183B63]/15 bg-white px-3 py-2 font-black text-[#183B63] tabular-nums"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={checkPracticeAnswer}
                className="mf-btn-gold flex-1 rounded-xl py-2.5 text-sm font-black cursor-pointer"
              >
                Kiểm tra đáp án
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={loadNewProblem}
                className="rounded-xl border border-[#183B63]/20 bg-white px-4 py-2.5 text-xs font-extrabold text-[#183B63] hover:bg-[#EEF5FD] cursor-pointer"
              >
                {loading ? "Đang tạo..." : "Bài khác"}
              </button>
            </div>
          </div>
        )}

        <FeedbackPanel status={feedback.status} message={feedback.message} />
      </div>
    </div>
  );
}
