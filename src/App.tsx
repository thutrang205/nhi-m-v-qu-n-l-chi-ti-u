import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Lightbulb, MessageCircle, Play, Star } from "lucide-react";
import { DadCharacter } from "./components/DadCharacter";
import { DadDialogue } from "./components/DadDialogue";
import { MathFamilyLogo } from "./components/FoodIllustrations";
import { GameHeader } from "./components/GameHeader";
import { MissionMap } from "./components/MissionMap";
import { SummaryScreen, VerifiedPracticeModal } from "./components/SummaryScreen";
import {
  ConfirmModal,
  MissionCompleteBanner,
  RewardPanel,
} from "./components/SharedModals";
import { MISSIONS, MISSION_ORDER } from "./data/missions";
import { Mission1Receipt } from "./missions/Mission1Receipt";
import { Mission2Cashier } from "./missions/Mission2Cashier";
import { Mission3ErrorDetective } from "./missions/Mission3ErrorDetective";
import { Mission4Budget } from "./missions/Mission4Budget";
import { Mission5EscapeRoom } from "./missions/Mission5EscapeRoom";
import { askDadAI, fetchAiStatus } from "./services/aiService";
import {
  clearProgress,
  completeMissionProgress,
  isMissionUnlocked,
  loadProgress,
  saveProgress,
} from "./services/progressService";
import {
  DadChatMessage,
  DadExpression,
  GameProgress,
  MissionId,
  ScreenView,
} from "./types/game";

export default function App() {
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [screen, setScreen] = useState<ScreenView>("intro");
  const [activeMissionId, setActiveMissionId] = useState<MissionId>(1);

  // Dad character & AI Dialogue state
  const [dadExpression, setDadExpression] = useState<DadExpression>("greeting");
  const [dadNarration, setDadNarration] = useState<string>(
    "Chào con! Bố đang cần trợ thủ giải 5 thử thách Toán học để chuẩn bị bữa tiệc gia đình thật bất ngờ đấy!"
  );
  const [isDialogueOpen, setIsDialogueOpen] = useState(false);
  const [aiMode, setAiMode] = useState<"live" | "demo">("demo");
  const [chatByMission, setChatByMission] = useState<Record<number, DadChatMessage[]>>({});
  const [followUps, setFollowUps] = useState<string[]>([]);
  const [aiLoading, setAiLoading] = useState(false);

  // Per-mission session tracking
  const [currentStepLabel, setCurrentStepLabel] = useState("Bắt đầu nhiệm vụ");
  const [studentStateText, setStudentStateText] = useState("Đang quan sát dữ kiện");
  const [sessionWrongAttempts, setSessionWrongAttempts] = useState(0);
  const [sessionHintsRevealed, setSessionHintsRevealed] = useState(0);
  const [sessionViewedSolution, setSessionViewedSolution] = useState(false);
  const [completionInfo, setCompletionInfo] = useState<{
    stars: number;
    xpEarned: number;
    isFirstCompletion: boolean;
  } | null>(null);

  // Modals
  const [rewardsOpen, setRewardsOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [practiceModalOpen, setPracticeModalOpen] = useState(false);

  useEffect(() => {
    fetchAiStatus().then((s) => setAiMode(s.mode));
  }, []);

  const currentMission = MISSIONS[activeMissionId];
  const currentRecord = progress.missions[activeMissionId];

  const handleOpenMission = (id: MissionId) => {
    if (!isMissionUnlocked(progress, id)) return;
    setActiveMissionId(id);
    setScreen("mission");
    setCompletionInfo(null);
    setSessionWrongAttempts(0);
    setSessionHintsRevealed(0);
    setSessionViewedSolution(progress.missions[id].viewedSolution);
    setIsDialogueOpen(false);
    setFollowUps([]);
    setCurrentStepLabel("Khởi động nhiệm vụ");
    setStudentStateText("Đang đọc dữ kiện bài toán");
    setDadExpression(id === 3 ? "concerned" : "explaining");
    setDadNarration(MISSIONS[id].storyIntro);
  };

  const handleRevealHint = () => {
    const nextCount = Math.min(currentMission.hints.length, sessionHintsRevealed + 1);
    if (nextCount === sessionHintsRevealed) return;
    setSessionHintsRevealed(nextCount);
    setDadExpression("explaining");

    setProgress((prev) => {
      const updated: GameProgress = {
        ...prev,
        missions: {
          ...prev.missions,
          [activeMissionId]: {
            ...prev.missions[activeMissionId],
            hintsUsed: prev.missions[activeMissionId].hintsUsed + 1,
          },
        },
      };
      saveProgress(updated);
      return updated;
    });
  };

  const handleRequestViewSolution = () => {
    setSessionViewedSolution(true);
    setProgress((prev) => {
      const updated: GameProgress = {
        ...prev,
        missions: {
          ...prev.missions,
          [activeMissionId]: {
            ...prev.missions[activeMissionId],
            viewedSolution: true,
          },
        },
      };
      saveProgress(updated);
      return updated;
    });
  };

  const handleAskDad = async (question: string) => {
    const userMsg: DadChatMessage = {
      id: `u_${Date.now()}`,
      role: "student",
      text: question,
      timestamp: Date.now(),
    };
    const existing = chatByMission[activeMissionId] || [];
    const nextHistory = [...existing, userMsg];
    setChatByMission((prev) => ({ ...prev, [activeMissionId]: nextHistory }));
    setAiLoading(true);
    setDadExpression("thinking");

    try {
      const res = await askDadAI({
        question,
        missionId: activeMissionId,
        missionTitle: currentMission.title,
        currentStep: currentStepLabel,
        problemContext: currentMission.problemContextForAI,
        studentState: studentStateText,
        chatHistory: nextHistory,
      });

      setAiMode(res.mode);
      setFollowUps(res.suggestedFollowUps || []);
      const dadMsg: DadChatMessage = {
        id: `d_${Date.now()}`,
        role: "dad",
        text: res.reply,
        mode: res.mode,
        timestamp: Date.now(),
      };
      setChatByMission((prev) => ({
        ...prev,
        [activeMissionId]: [...nextHistory, dadMsg],
      }));
      setDadNarration(res.reply);
      setDadExpression("talking");
    } catch (err) {
      const errText =
        err instanceof Error
          ? err.message
          : "Bố đang bị gián đoạn kết nối một chút, con thử lại nhé!";
      const errMsg: DadChatMessage = {
        id: `e_${Date.now()}`,
        role: "dad",
        text: errText,
        timestamp: Date.now(),
      };
      setChatByMission((prev) => ({
        ...prev,
        [activeMissionId]: [...nextHistory, errMsg],
      }));
      setDadExpression("concerned");
    } finally {
      setAiLoading(false);
    }
  };

  const handleMissionComplete = (wrongAttemptsFromMission: number) => {
    const totalWrong = Math.max(sessionWrongAttempts, wrongAttemptsFromMission);
    const result = completeMissionProgress(progress, activeMissionId, {
      wrongAttempts: totalWrong,
      hintsUsed: sessionHintsRevealed,
      viewedSolution: sessionViewedSolution,
    });
    setProgress(result.next);
    setCompletionInfo({
      stars: result.rewardStars,
      xpEarned: result.rewardXp,
      isFirstCompletion: result.isFirstCompletion,
    });
    setDadExpression("celebrating");
  };

  const handleNextAfterMission = () => {
    if (activeMissionId < 5) {
      handleOpenMission((activeMissionId + 1) as MissionId);
    } else {
      setScreen("summary");
      setDadExpression("celebrating");
    }
  };

  const handleConfirmReset = () => {
    const fresh = clearProgress();
    setProgress(fresh);
    setChatByMission({});
    setCompletionInfo(null);
    setResetModalOpen(false);
    setScreen("map");
    setDadExpression("greeting");
    setDadNarration("Chúng ta bắt đầu lại hành trình mới nhé! Bố luôn sẵn sàng đồng hành cùng con.");
  };

  const completedCount = MISSION_ORDER.filter((id) => progress.missions[id].completed).length;

  return (
    <div className="min-h-dvh lg:h-dvh flex flex-col bg-[#FFF9EF] text-[#26364A] lg:overflow-hidden">
      {screen !== "intro" && (
        <GameHeader
          screen={screen}
          activeMissionId={activeMissionId}
          progress={progress}
          onGoMap={() => {
            setScreen("map");
            setIsDialogueOpen(false);
            setDadExpression("encouraging");
          }}
          onOpenRewards={() => setRewardsOpen(true)}
          onRequestReset={() => setResetModalOpen(true)}
          onSelectMission={handleOpenMission}
        />
      )}

      <main className="flex-1 min-h-0 relative overflow-y-auto lg:overflow-hidden">
        <AnimatePresence mode="wait">
          {/* STAGE 1: FULL-SCREEN 2-COLUMN INTRO SCREEN */}
          {screen === "intro" && (
            <motion.section
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="relative h-full w-full overflow-y-auto lg:overflow-hidden"
            >
              <img
                src={MISSIONS[5].backgroundImage}
                alt="Bối cảnh bữa tiệc gia đình Math Family"
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#183B63]/45 via-[#FFF9EF]/45 to-[#FFF9EF]/65" />

              <div className="relative z-10 mx-auto grid h-full max-w-[1440px] gap-4 px-4 sm:px-6 py-5 lg:grid-cols-12 items-center">
                {/* Left: Cutout 3D Dad standing directly in scene */}
                <div className="lg:col-span-4 h-full flex flex-col justify-end items-center">
                  <div className="mb-2 max-w-xs rounded-2xl border-2 border-white bg-white/95 px-4 py-2.5 text-sm font-bold text-[#183B63] shadow-lg text-center">
                    “Chào con! Sẵn sàng cùng Bố giải mã 5 thử thách hôm nay chưa nào?”
                  </div>
                  <DadCharacter
                    expression="greeting"
                    size="scene"
                    onClick={() => {
                      setScreen("map");
                      setDadExpression("encouraging");
                    }}
                  />
                </div>

                {/* Right: Frosted Welcome Card */}
                <div className="lg:col-span-8 rounded-3xl border-2 border-white/85 bg-[#FFF9EF]/92 p-6 sm:p-8 shadow-2xl backdrop-blur-md space-y-5">
                  <MathFamilyLogo size="lg" />

                  <div className="space-y-2">
                    <p className="text-xs sm:text-sm font-extrabold uppercase tracking-wider text-[#3D83D5]">
                      Toán lớp 9 · Giải bài toán bằng cách lập hệ phương trình
                    </p>
                    <h1 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black text-[#183B63] leading-tight">
                      Nhiệm vụ cùng Bố – Giải mã bí mật bữa tiệc
                    </h1>
                    <p className="text-sm sm:text-base text-[#26364A]/90 leading-relaxed max-w-2xl">
                      Gia đình mình sắp có một bữa tiệc bất ngờ! Bố đi mua sắm nhưng hóa đơn bị nhòe, máy tính tiền gặp sự cố và chiếc hộp bí mật vẫn đang khóa. Con hãy đồng hành cùng Bố vượt qua 5 thử thách Toán học nhé!
                    </p>
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3 text-xs font-bold text-[#183B63]">
                    <div className="rounded-2xl bg-white/90 border border-[#183B63]/10 p-3">
                      <span className="block font-black text-[#3D83D5] text-sm">5 Nhiệm vụ</span>
                      Tương tác khác biệt theo cốt truyện
                    </div>
                    <div className="rounded-2xl bg-white/90 border border-[#183B63]/10 p-3">
                      <span className="block font-black text-[#25A57A] text-sm">Hỏi Bố 24/7</span>
                      Gợi ý từng bước không lộ đáp án
                    </div>
                    <div className="rounded-2xl bg-white/90 border border-[#183B63]/10 p-3">
                      <span className="block font-black text-[#E8873E] text-sm">5 Huy hiệu</span>
                      Lưu tiến trình học tập tự động
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setScreen("map");
                        setDadExpression("encouraging");
                      }}
                      className="mf-btn-primary inline-flex items-center gap-2.5 rounded-2xl px-7 py-3.5 text-base font-black cursor-pointer"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      <span>Bắt đầu nhiệm vụ</span>
                    </button>

                    {completedCount > 0 && (
                      <button
                        type="button"
                        onClick={() => setScreen("summary")}
                        className="rounded-2xl border-2 border-[#FFD36A] bg-[#FFFDF6] px-5 py-3.5 text-sm font-extrabold text-[#183B63] hover:bg-[#FFD36A]/25 cursor-pointer"
                      >
                        Tiếp tục hành trình ({completedCount}/5)
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* STAGE 2: MISSION MAP */}
          {screen === "map" && (
            <motion.section
              key="map"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="h-full w-full"
            >
              <MissionMap
                progress={progress}
                onSelectMission={handleOpenMission}
                onOpenSummary={() => setScreen("summary")}
                onOpenPractice={() => setPracticeModalOpen(true)}
                onDadClick={() => handleOpenMission(1)}
              />
            </motion.section>
          )}

          {/* STAGE 3: ACTIVE MISSION WORKSPACE (PARALLEL 2-COLUMN FULL-SCREEN SCENE) */}
          {screen === "mission" && (
            <motion.section
              key={`mission-${activeMissionId}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="relative h-full w-full overflow-y-auto lg:overflow-hidden"
            >
              {/* Distinct Full-Bleed 3D Scenery for Active Mission */}
              <img
                src={currentMission.backgroundImage}
                alt={`Bối cảnh Nhiệm vụ ${activeMissionId}: ${currentMission.title}`}
                referrerPolicy="no-referrer"
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#183B63]/35 via-[#FFF9EF]/15 to-[#FFF9EF]/30" />

              {/* Parallel 2-Column Game Stage: Left ~33% Dad | Right ~67% Challenge Board */}
              <div className="relative z-10 mx-auto grid h-full max-w-[1440px] gap-4 px-4 sm:px-6 py-3 lg:grid-cols-12 items-stretch">
                {/* LEFT COLUMN: Static Cutout 3D Dad in Scenery + Speech Bubble */}
                <div className="lg:col-span-4 h-full min-h-0 flex flex-col justify-end items-center relative">
                  <div className="mb-1.5 w-full max-w-xs space-y-1.5 flex flex-col items-center shrink-0">
                    <div className="w-full rounded-2xl border-2 border-white bg-white/95 px-3.5 py-2 text-xs sm:text-sm font-bold text-[#183B63] shadow-lg text-center leading-snug line-clamp-4">
                      “{dadNarration}”
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setIsDialogueOpen((v) => !v)}
                        className="mf-btn-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-black cursor-pointer whitespace-nowrap shadow-md"
                      >
                        <MessageCircle className="h-3.5 w-3.5" />
                        <span>{isDialogueOpen ? "Thu gọn" : "Hỏi Bố"}</span>
                      </button>

                      {sessionHintsRevealed === 0 && !isDialogueOpen && (
                        <button
                          type="button"
                          onClick={() => {
                            setIsDialogueOpen(true);
                            handleRevealHint();
                          }}
                          className="inline-flex items-center gap-1 rounded-full border-2 border-white bg-white/95 px-3 py-1.5 text-xs font-extrabold text-[#3D83D5] hover:bg-white cursor-pointer whitespace-nowrap shadow"
                        >
                          <Lightbulb className="h-3.5 w-3.5 text-[#D49A2A]" />
                          <span>Gợi ý</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <DadCharacter
                    expression={dadExpression}
                    onClick={() => setIsDialogueOpen((v) => !v)}
                    size="scene"
                  />

                  {/* Anchored Popover inside Left Column (never pushes page height) */}
                  {isDialogueOpen && (
                    <div className="absolute inset-x-0 bottom-2 z-40 flex justify-center">
                      <DadDialogue
                        isOpen={isDialogueOpen}
                        onClose={() => {
                          setIsDialogueOpen(false);
                          setDadExpression("idle");
                        }}
                        mission={currentMission}
                        latestDadNarration={dadNarration}
                        messages={chatByMission[activeMissionId] || []}
                        onSendQuestion={handleAskDad}
                        isLoading={aiLoading}
                        aiMode={aiMode}
                        hintsRevealed={sessionHintsRevealed}
                        onRevealNextHint={handleRevealHint}
                        canViewSolution={
                          sessionWrongAttempts >= 1 ||
                          sessionHintsRevealed >= 2 ||
                          currentRecord.completed
                        }
                        hasViewedSolution={sessionViewedSolution}
                        onRequestViewSolution={handleRequestViewSolution}
                        suggestedFollowUps={followUps}
                      />
                    </div>
                  )}
                </div>

                {/* RIGHT COLUMN: Blue Mission Banner + Frosted Challenge Board */}
                <div className="lg:col-span-8 h-full min-h-0 flex flex-col justify-center gap-2.5">
                  {/* Blue Rounded Mission Title Banner */}
                  <div className="flex items-center justify-center shrink-0">
                    <div className="inline-flex items-center gap-2 rounded-full border-2 border-white/85 bg-gradient-to-b from-[#4E93E6] to-[#2B6EC2] px-5 py-1.5 text-white shadow-lg">
                      <Star className="h-4 w-4 fill-[#FFD36A] text-[#FFD36A] shrink-0" />
                      <h1 className="font-display text-base sm:text-xl font-black tracking-tight">
                        Nhiệm vụ {activeMissionId}: {currentMission.title}
                      </h1>
                    </div>
                  </div>

                  {/* Frosted Cream Challenge Board */}
                  <div className="relative flex-1 min-h-0 flex flex-col gap-2.5 rounded-3xl border-2 border-white/85 bg-[#FFF9EF]/92 p-4 shadow-2xl backdrop-blur-md overflow-y-auto lg:overflow-hidden">
                    {/* Active Mission Workspace */}
                    <div className="flex-1 min-h-0">
                      {activeMissionId === 1 && (
                        <Mission1Receipt
                          onStepChange={(step, state) => {
                            setCurrentStepLabel(step);
                            setStudentStateText(state);
                          }}
                          onDadFeedback={(text, expr) => {
                            setDadNarration(text);
                            setDadExpression(expr);
                          }}
                          onWrongAttempt={() => setSessionWrongAttempts((w) => w + 1)}
                          onComplete={handleMissionComplete}
                          isAlreadyCompleted={currentRecord.completed}
                        />
                      )}

                      {activeMissionId === 2 && (
                        <Mission2Cashier
                          onStepChange={(step, state) => {
                            setCurrentStepLabel(step);
                            setStudentStateText(state);
                          }}
                          onDadFeedback={(text, expr) => {
                            setDadNarration(text);
                            setDadExpression(expr);
                          }}
                          onWrongAttempt={() => setSessionWrongAttempts((w) => w + 1)}
                          onComplete={handleMissionComplete}
                          isAlreadyCompleted={currentRecord.completed}
                        />
                      )}

                      {activeMissionId === 3 && (
                        <Mission3ErrorDetective
                          onStepChange={(step, state) => {
                            setCurrentStepLabel(step);
                            setStudentStateText(state);
                          }}
                          onDadFeedback={(text, expr) => {
                            setDadNarration(text);
                            setDadExpression(expr);
                          }}
                          onWrongAttempt={() => setSessionWrongAttempts((w) => w + 1)}
                          onComplete={handleMissionComplete}
                          isAlreadyCompleted={currentRecord.completed}
                        />
                      )}

                      {activeMissionId === 4 && (
                        <Mission4Budget
                          onStepChange={(step, state) => {
                            setCurrentStepLabel(step);
                            setStudentStateText(state);
                          }}
                          onDadFeedback={(text, expr) => {
                            setDadNarration(text);
                            setDadExpression(expr);
                          }}
                          onWrongAttempt={() => setSessionWrongAttempts((w) => w + 1)}
                          onComplete={handleMissionComplete}
                          isAlreadyCompleted={currentRecord.completed}
                        />
                      )}

                      {activeMissionId === 5 && (
                        <Mission5EscapeRoom
                          onStepChange={(step, state) => {
                            setCurrentStepLabel(step);
                            setStudentStateText(state);
                          }}
                          onDadFeedback={(text, expr) => {
                            setDadNarration(text);
                            setDadExpression(expr);
                          }}
                          onWrongAttempt={() => setSessionWrongAttempts((w) => w + 1)}
                          onComplete={handleMissionComplete}
                          isAlreadyCompleted={currentRecord.completed}
                        />
                      )}
                    </div>

                    {/* Completion Overlay inside Board (Zero vertical scroll!) */}
                    {completionInfo && (
                      <div className="absolute inset-0 z-20 flex items-center justify-center bg-[#183B63]/40 backdrop-blur-xs p-4">
                        <div className="w-full max-w-xl space-y-2">
                          <MissionCompleteBanner
                            missionId={activeMissionId}
                            stars={completionInfo.stars}
                            xpEarned={completionInfo.xpEarned}
                            isFirstCompletion={completionInfo.isFirstCompletion}
                            onNextMission={handleNextAfterMission}
                            onBackMap={() => setScreen("map")}
                          />
                          <div className="flex justify-center">
                            <button
                              type="button"
                              onClick={() => setCompletionInfo(null)}
                              className="rounded-full bg-white/95 px-4 py-1 text-xs font-extrabold text-[#183B63] shadow cursor-pointer hover:bg-white"
                            >
                              Xem lại kết quả màn chơi
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </motion.section>
          )}

          {/* STAGE 4: GRAND SUMMARY SCREEN */}
          {screen === "summary" && (
            <motion.section
              key="summary"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="h-full w-full"
            >
              <SummaryScreen
                progress={progress}
                onBackToMap={() => setScreen("map")}
                onRequestReset={() => setResetModalOpen(true)}
              />
            </motion.section>
          )}
        </AnimatePresence>
      </main>

      <RewardPanel
        isOpen={rewardsOpen}
        onClose={() => setRewardsOpen(false)}
        progress={progress}
      />

      <ConfirmModal
        isOpen={resetModalOpen}
        title="Chơi lại từ đầu?"
        message="Toàn bộ tiến trình, sao, điểm kinh nghiệm và huy hiệu đã lưu sẽ được đặt lại về ban đầu để con trải nghiệm lại từ Nhiệm vụ 1."
        confirmLabel="Xác nhận chơi lại"
        onConfirm={handleConfirmReset}
        onCancel={() => setResetModalOpen(false)}
      />

      <VerifiedPracticeModal
        isOpen={practiceModalOpen}
        onClose={() => setPracticeModalOpen(false)}
      />
    </div>
  );
}
