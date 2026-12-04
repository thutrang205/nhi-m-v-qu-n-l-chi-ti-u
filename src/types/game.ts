export type DadExpression =
  | "idle"
  | "greeting"
  | "thinking"
  | "talking"
  | "explaining"
  | "encouraging"
  | "concerned"
  | "celebrating";

export type ScreenView = "intro" | "map" | "mission" | "summary";

export type MissionId = 1 | 2 | 3 | 4 | 5;

export interface BadgeInfo {
  id: string;
  name: string;
  title: string;
  description: string;
  color: string;
  accentColor: string;
}

export interface MissionHintTier {
  level: 1 | 2 | 3 | 4;
  label: string;
  text: string;
}

export interface MissionConfig {
  id: MissionId;
  title: string;
  shortTitle: string;
  subtitle: string;
  storyIntro: string;
  learningGoals: string[];
  problemContextForAI: string;
  backgroundImage: string;
  accentColor: string;
  maxXp: number;
  badge: BadgeInfo;
  hints: MissionHintTier[];
  solutionSteps: string[];
}

export interface MissionRecord {
  completed: boolean;
  stars: number; // 0..3
  xpEarned: number;
  attempts: number;
  hintsUsed: number;
  viewedSolution: boolean;
  completedAt: string | null;
}

export interface GameProgress {
  missions: Record<MissionId, MissionRecord>;
  totalXp: number;
  lastPlayedAt: string;
}

export interface DadChatMessage {
  id: string;
  role: "dad" | "student";
  text: string;
  mode?: "live" | "demo";
  timestamp: number;
}

export interface ValidationResult {
  isValid: boolean;
  feedback: string;
  dadExpression: DadExpression;
  errorField?: string;
}

export interface VerifiedPracticeProblem {
  title: string;
  story: string;
  itemA: string;
  itemB: string;
  unit: string;
  a1: number;
  b1: number;
  c1: number;
  a2: number;
  b2: number;
  c2: number;
  solX: number;
  solY: number;
  source: "live" | "demo";
}
