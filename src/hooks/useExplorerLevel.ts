import { useCallback, useEffect, useState } from 'react';

export interface ExplorerState {
  xp: number;
  level: number;
  rank: string;
  progressPct: number;
  toast: string | null;
  grantXp: (actionId: string, amount: number, label: string) => void;
  resetProgress: () => void;
}

const STORAGE_KEY = 'folio-explorer-v1';

const RANKS = [
  { minXp: 0, level: 1, title: 'Desk Reader' },
  { minXp: 80, level: 2, title: 'Draftsperson' },
  { minXp: 180, level: 3, title: 'Systems Designer' },
  { minXp: 320, level: 4, title: 'Lead Architect' },
  { minXp: 480, level: 5, title: 'Master Folio' },
];

function loadSaved(): { xp: number; completed: string[] } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { xp: 20, completed: ['init'] };
    const parsed = JSON.parse(raw) as { xp?: number; completed?: string[] };
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 20,
      completed: Array.isArray(parsed.completed) ? parsed.completed : ['init'],
    };
  } catch {
    return { xp: 20, completed: ['init'] };
  }
}

export function useExplorerLevel(): ExplorerState {
  const [xp, setXp] = useState(() => loadSaved().xp);
  const [completed, setCompleted] = useState<Set<string>>(
    () => new Set(loadSaved().completed)
  );
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ xp, completed: Array.from(completed) })
      );
    } catch {
      // Ignore storage quota / privacy mode errors
    }
  }, [xp, completed]);

  const currentRank =
    [...RANKS].reverse().find((r) => xp >= r.minXp) ?? RANKS[0];
  const nextRank = RANKS.find((r) => r.minXp > xp);

  const progressPct = nextRank
    ? Math.min(
        100,
        Math.round(
          ((xp - currentRank.minXp) / (nextRank.minXp - currentRank.minXp)) * 100
        )
      )
    : 100;

  const grantXp = useCallback(
    (actionId: string, amount: number, label: string) => {
      if (completed.has(actionId)) return;

      setCompleted((prev) => new Set(prev).add(actionId));
      setXp((prev) => {
        const next = prev + amount;
        const prevLv = ([...RANKS].reverse().find((r) => prev >= r.minXp) ?? RANKS[0]).level;
        const nextRankObj = [...RANKS].reverse().find((r) => next >= r.minXp) ?? RANKS[0];

        if (nextRankObj.level > prevLv) {
          setToast(`LEVEL UP • Lv.${nextRankObj.level} ${nextRankObj.title}`);
        } else {
          setToast(`+${amount} XP • ${label}`);
        }
        setTimeout(() => setToast(null), 2600);
        return next;
      });
    },
    [completed]
  );

  const resetProgress = useCallback(() => {
    setXp(20);
    setCompleted(new Set(['init']));
    setToast('Progress reset • Lv.1 Desk Reader');
    setTimeout(() => setToast(null), 2200);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  }, []);

  return {
    xp,
    level: currentRank.level,
    rank: currentRank.title,
    progressPct,
    toast,
    grantXp,
    resetProgress,
  };
}
