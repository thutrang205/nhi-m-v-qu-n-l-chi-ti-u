import { MISSIONS, MISSION_ORDER } from "../data/missions";
import { GameProgress, MissionId, MissionRecord } from "../types/game";

const STORAGE_KEY = "math_family_progress_v1";

function createDefaultRecord(): MissionRecord {
  return {
    completed: false,
    stars: 0,
    xpEarned: 0,
    attempts: 0,
    hintsUsed: 0,
    viewedSolution: false,
    completedAt: null,
  };
}

export function createInitialProgress(): GameProgress {
  return {
    missions: {
      1: createDefaultRecord(),
      2: createDefaultRecord(),
      3: createDefaultRecord(),
      4: createDefaultRecord(),
      5: createDefaultRecord(),
    },
    totalXp: 0,
    lastPlayedAt: new Date().toISOString(),
  };
}

export function loadProgress(): GameProgress {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<GameProgress>;
    const base = createInitialProgress();
    if (!parsed.missions) return base;

    for (const id of MISSION_ORDER) {
      const rec = parsed.missions[id];
      if (rec && typeof rec.completed === "boolean") {
        base.missions[id] = {
          completed: Boolean(rec.completed),
          stars: Math.max(0, Math.min(3, Number(rec.stars) || 0)),
          xpEarned: Math.max(0, Number(rec.xpEarned) || 0),
          attempts: Math.max(0, Number(rec.attempts) || 0),
          hintsUsed: Math.max(0, Number(rec.hintsUsed) || 0),
          viewedSolution: Boolean(rec.viewedSolution),
          completedAt: rec.completedAt || null,
        };
      }
    }
    base.totalXp = MISSION_ORDER.reduce(
      (sum, id) => sum + (base.missions[id].completed ? base.missions[id].xpEarned : 0),
      0
    );
    base.lastPlayedAt = parsed.lastPlayedAt || new Date().toISOString();
    return base;
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors safely
  }
}

export function clearProgress(): GameProgress {
  const fresh = createInitialProgress();
  saveProgress(fresh);
  return fresh;
}

export function isMissionUnlocked(progress: GameProgress, missionId: MissionId): boolean {
  if (missionId === 1) return true;
  const prevId = (missionId - 1) as MissionId;
  return Boolean(progress.missions[prevId]?.completed);
}

export function calculateReward(
  missionId: MissionId,
  params: { wrongAttempts: number; hintsUsed: number; viewedSolution: boolean }
): { stars: number; xp: number } {
  const maxXp = MISSIONS[missionId].maxXp;

  let stars = 3;
  if (params.viewedSolution) {
    stars = 1;
  } else if (params.wrongAttempts >= 3 || params.hintsUsed >= 2) {
    stars = 2;
  }

  let xpRatio = 1.0;
  if (params.viewedSolution) {
    xpRatio = 0.55;
  } else {
    const penalty = Math.min(0.35, params.wrongAttempts * 0.07 + params.hintsUsed * 0.08);
    xpRatio = Math.max(0.65, 1 - penalty);
  }

  const xp = Math.round((maxXp * xpRatio) / 5) * 5;
  return { stars, xp };
}

export function completeMissionProgress(
  current: GameProgress,
  missionId: MissionId,
  params: { wrongAttempts: number; hintsUsed: number; viewedSolution: boolean }
): {
  next: GameProgress;
  isFirstCompletion: boolean;
  rewardStars: number;
  rewardXp: number;
} {
  const prevRec = current.missions[missionId];
  const { stars, xp } = calculateReward(missionId, params);

  // Prevent duplicate reward stacking on replays:
  // If already completed, keep historical earned XP/stars so total never double-counts!
  const isFirstCompletion = !prevRec.completed;

  const updatedRecord: MissionRecord = isFirstCompletion
    ? {
        completed: true,
        stars,
        xpEarned: xp,
        attempts: prevRec.attempts + params.wrongAttempts + 1,
        hintsUsed: prevRec.hintsUsed + params.hintsUsed,
        viewedSolution: params.viewedSolution,
        completedAt: new Date().toISOString(),
      }
    : {
        ...prevRec,
        attempts: prevRec.attempts + params.wrongAttempts + 1,
      };

  const nextMissions: Record<MissionId, MissionRecord> = {
    ...current.missions,
    [missionId]: updatedRecord,
  };

  const totalXp = MISSION_ORDER.reduce(
    (sum, id) => sum + (nextMissions[id].completed ? nextMissions[id].xpEarned : 0),
    0
  );

  const next: GameProgress = {
    missions: nextMissions,
    totalXp,
    lastPlayedAt: new Date().toISOString(),
  };

  saveProgress(next);
  return {
    next,
    isFirstCompletion,
    rewardStars: isFirstCompletion ? stars : prevRec.stars,
    rewardXp: isFirstCompletion ? xp : 0,
  };
}

export function getPlayerLevel(totalXp: number): number {
  if (totalXp >= 680) return 5;
  if (totalXp >= 480) return 4;
  if (totalXp >= 300) return 3;
  if (totalXp >= 120) return 2;
  return 1;
}
