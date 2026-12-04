import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Eye, Lightbulb, Send, X } from "lucide-react";
import { DadChatMessage, MissionConfig } from "../types/game";

interface DadDialogueProps {
  isOpen: boolean;
  onClose: () => void;
  mission: MissionConfig;
  latestDadNarration: string;
  messages: DadChatMessage[];
  onSendQuestion: (question: string) => Promise<void>;
  isLoading: boolean;
  aiMode: "live" | "demo";
  hintsRevealed: number;
  onRevealNextHint: () => void;
  canViewSolution: boolean;
  hasViewedSolution: boolean;
  onRequestViewSolution: () => void;
  suggestedFollowUps: string[];
}

export function DadDialogue({
  isOpen,
  onClose,
  mission,
  latestDadNarration,
  messages,
  onSendQuestion,
  isLoading,
  aiMode,
  hintsRevealed,
  onRevealNextHint,
  canViewSolution,
  hasViewedSolution,
  onRequestViewSolution,
  suggestedFollowUps,
}: DadDialogueProps) {
  const [input, setInput] = useState("");
  const [showSolutionPanel, setShowSolutionPanel] = useState(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages.length, isLoading, hintsRevealed, showSolutionPanel]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;
    setInput("");
    await onSendQuestion(trimmed);
  };

  const quickQuestions =
    suggestedFollowUps.length > 0
      ? suggestedFollowUps.slice(0, 2)
      : [
          "Con nên đặt ẩn x, y như thế nào ạ?",
          "Gợi ý bước tiếp theo cho con với ạ!",
        ];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: 10, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 8, scale: 0.96 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-sm max-h-[min(68vh,430px)] flex flex-col rounded-2xl border-2 border-[#3D83D5]/35 bg-white/97 p-3.5 shadow-[0_18px_40px_-12px_rgba(24,59,99,0.34)] backdrop-blur-md"
          role="dialog"
          aria-label="Hội thoại cùng Bố"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-2 border-b border-[#183B63]/10 pb-2 shrink-0">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="font-display text-sm font-extrabold text-[#183B63] truncate">
                  Hỏi Bố – NV {mission.id}
                </h3>
                {aiMode === "demo" && (
                  <span className="text-[11px] font-semibold text-[#D16834] whitespace-nowrap">
                    · Demo
                  </span>
                )}
              </div>
              <p className="text-[11px] text-[#26364A]/70 truncate">{mission.shortTitle}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Thu gọn hội thoại với Bố"
              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-[#26364A]/70 hover:bg-[#183B63]/8 hover:text-[#183B63] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Scrollable Messages & Hints Body */}
          <div ref={scrollRef} className="mt-2.5 flex-1 min-h-0 overflow-y-auto space-y-2 pr-1 text-xs">
            {messages.length === 0 ? (
              <div className="rounded-xl bg-[#FFF9EF] p-2.5 text-[#26364A] border border-[#FFD36A]/50">
                <p className="font-bold text-[#183B63] mb-0.5">Bố nhắn con:</p>
                <p className="leading-relaxed">{latestDadNarration}</p>
              </div>
            ) : (
              messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === "student" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[90%] rounded-xl px-2.5 py-1.5 leading-relaxed ${
                      msg.role === "student"
                        ? "bg-[#3D83D5] text-white"
                        : "bg-[#FFF9EF] text-[#26364A] border border-[#FFD36A]/50"
                    }`}
                  >
                    <p className="text-[10px] font-bold opacity-75">
                      {msg.role === "student" ? "Con" : "Bố"}
                    </p>
                    <p>{msg.text}</p>
                  </div>
                </div>
              ))
            )}

            {isLoading && (
              <div className="rounded-xl bg-[#FFF9EF] px-2.5 py-1.5 font-semibold text-[#183B63]/75 border border-[#FFD36A]/50">
                Bố đang suy nghĩ gợi ý cho con...
              </div>
            )}

            {hintsRevealed > 0 && (
              <div className="space-y-1 pt-1">
                {mission.hints.slice(0, hintsRevealed).map((h) => (
                  <div
                    key={h.level}
                    className="rounded-lg bg-[#BCE9D9]/40 px-2.5 py-1.5 text-[#183B63]"
                  >
                    <span className="font-extrabold">Cấp {h.level} ({h.label}): </span>
                    <span>{h.text}</span>
                  </div>
                ))}
              </div>
            )}

            {showSolutionPanel && canViewSolution && (
              <div className="rounded-xl bg-[#F4F8FD] p-2.5 border border-[#3D83D5]/25 text-[#183B63] space-y-1">
                <p className="font-extrabold text-[#3D83D5]">Hướng dẫn giải tham khảo:</p>
                {mission.solutionSteps.map((step, i) => (
                  <p key={i} className="leading-relaxed">
                    {i + 1}. {step}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Tiered Hints + Quick Questions + Form */}
          <div className="mt-2 border-t border-[#183B63]/10 pt-2 space-y-2 shrink-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={onRevealNextHint}
                disabled={hintsRevealed >= mission.hints.length}
                className="inline-flex items-center gap-1 rounded-lg bg-[#FFD36A]/50 px-2.5 py-1 text-[11px] font-extrabold text-[#183B63] hover:bg-[#FFD36A]/80 disabled:opacity-45 cursor-pointer"
              >
                <Lightbulb className="h-3 w-3 text-[#C58822]" />
                {hintsRevealed === 0
                  ? "Gợi ý Cấp 1"
                  : hintsRevealed < mission.hints.length
                  ? `Gợi ý Cấp ${hintsRevealed + 1}/${mission.hints.length}`
                  : "Đủ 4 gợi ý"}
              </button>

              {canViewSolution && (
                <button
                  type="button"
                  onClick={() => {
                    if (!hasViewedSolution) onRequestViewSolution();
                    setShowSolutionPanel((v) => !v);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-[#183B63]/20 bg-white px-2.5 py-1 text-[11px] font-bold text-[#183B63] hover:bg-[#FFF9EF] cursor-pointer"
                >
                  <Eye className="h-3 w-3 text-[#3D83D5]" />
                  {showSolutionPanel ? "Ẩn lời giải" : "Xem lời giải"}
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1">
              {quickQuestions.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={isLoading}
                  onClick={() => onSendQuestion(q)}
                  className="rounded-lg bg-[#EEF5FD] px-2 py-1 text-left text-[11px] font-semibold text-[#183B63] hover:bg-[#DCEBFF] cursor-pointer"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-1.5">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Con muốn hỏi Bố điều gì?"
                maxLength={400}
                className="flex-1 rounded-xl border border-[#183B63]/20 bg-[#FFF9EF]/70 px-2.5 py-1.5 text-xs text-[#26364A] placeholder:text-[#26364A]/45 focus:border-[#3D83D5] focus:bg-white focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                aria-label="Gửi câu hỏi cho Bố"
                className="mf-btn-primary inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl disabled:opacity-45 cursor-pointer"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
