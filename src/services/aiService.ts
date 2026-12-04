import { DadChatMessage, MissionId, VerifiedPracticeProblem } from "../types/game";

export interface AskDadResponse {
  mode: "live" | "demo";
  reply: string;
  suggestedFollowUps: string[];
}

async function safeParseJson<T>(res: Response): Promise<T | null> {
  const text = await res.text();
  if (!text) return null;
  try {
    return JSON.parse(text) as T;
  } catch {
    return null;
  }
}

export async function fetchAiStatus(): Promise<{ configured: boolean; mode: "live" | "demo" }> {
  try {
    const res = await fetch("/api/ai-status");
    if (!res.ok) return { configured: false, mode: "demo" };
    const data = await safeParseJson<{ configured: boolean; mode: "live" | "demo" }>(res);
    return data ?? { configured: false, mode: "demo" };
  } catch {
    return { configured: false, mode: "demo" };
  }
}

export async function askDadAI(params: {
  question: string;
  missionId: MissionId;
  missionTitle: string;
  currentStep: string;
  problemContext: string;
  studentState: string;
  chatHistory: DadChatMessage[];
}): Promise<AskDadResponse> {
  const res = await fetch("/api/ask-dad", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      question: params.question,
      missionId: params.missionId,
      missionTitle: params.missionTitle,
      currentStep: params.currentStep,
      problemContext: params.problemContext,
      studentState: params.studentState,
      chatHistory: params.chatHistory.slice(-6).map((m) => ({
        role: m.role,
        text: m.text,
      })),
    }),
  });

  const data = await safeParseJson<AskDadResponse & { error?: string }>(res);
  if (!res.ok || !data) {
    throw new Error(data?.error || "Không thể kết nối với Bố lúc này. Con thử hỏi lại nhé!");
  }
  return data;
}

export async function fetchVerifiedPracticeProblem(
  topicHint?: string
): Promise<VerifiedPracticeProblem> {
  const res = await fetch("/api/practice-question", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topicHint }),
  });
  const data = await safeParseJson<VerifiedPracticeProblem & { error?: string }>(res);
  if (!res.ok || !data) {
    throw new Error(data?.error || "Không thể tạo bài luyện tập mới.");
  }
  return data;
}
