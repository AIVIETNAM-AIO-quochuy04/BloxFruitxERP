import { useState, useEffect, useCallback } from 'react';
import { PlayerProgress } from '../types';
import { sound } from '../utils/sound';

const STORAGE_KEY = 'blox_fruits_erp_300_v1';

const DEFAULT_PROGRESS: PlayerProgress = {
  pirateName: 'Tân Thủ ERP',
  beli: 2500, // Starter Beli so player can buy Ice right away or save for Buddha/Dragon
  bounty: 100000,
  xp: 0,
  level: 1,
  equippedFruitId: 'flame',
  unlockedFruitIds: ['flame', 'buddha'], // Give Flame + Buddha unlocked at start so they can immediately enjoy Beast Transformation too!
  awakenedFruitIds: [],
  fruitMastery: { flame: 15, buddha: 10 },
  questionStats: {},
  highScores: {
    bossRaidsWon: 0,
    fusionBestScore: 0,
    grandLineIslandsCleared: 0,
    slicerBestScore: 0,
    awakeningCompleted: 0,
  },
  soundEnabled: true,
};

export function usePlayerProgress() {
  const [progress, setProgress] = useState<PlayerProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          ...DEFAULT_PROGRESS,
          ...parsed,
          highScores: { ...DEFAULT_PROGRESS.highScores, ...(parsed.highScores || {}) },
        };
      }
    } catch {
      // ignore storage errors
    }
    return DEFAULT_PROGRESS;
  });

  useEffect(() => {
    sound.enabled = progress.soundEnabled;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // ignore quota errors
    }
  }, [progress]);

  const recordAnswer = useCallback(
    (questionId: number, isCorrect: boolean, rewardBeli = 0, rewardBounty = 0) => {
      setProgress((prev) => {
        const existing = prev.questionStats[questionId] || {
          attempts: 0,
          correct: 0,
          wrong: 0,
          streak: 0,
          lastSeen: 0,
        };
        const updatedStat = {
          attempts: existing.attempts + 1,
          correct: existing.correct + (isCorrect ? 1 : 0),
          wrong: existing.wrong + (isCorrect ? 0 : 1),
          streak: isCorrect ? existing.streak + 1 : 0,
          lastResult: (isCorrect ? 'correct' : 'wrong') as 'correct' | 'wrong',
          lastSeen: Date.now(),
        };

        const xpGain = isCorrect ? 35 : 8;
        const newXp = prev.xp + xpGain;
        const newLevel = Math.min(2600, 1 + Math.floor(newXp / 100) * 5);
        const curMastery = prev.fruitMastery[prev.equippedFruitId] || 1;

        return {
          ...prev,
          beli: prev.beli + (isCorrect ? rewardBeli : 0),
          bounty: prev.bounty + (isCorrect ? rewardBounty : 0),
          xp: newXp,
          level: newLevel,
          fruitMastery: {
            ...prev.fruitMastery,
            [prev.equippedFruitId]: Math.min(600, curMastery + (isCorrect ? 3 : 1)),
          },
          questionStats: {
            ...prev.questionStats,
            [questionId]: updatedStat,
          },
        };
      });
    },
    []
  );

  const addRewards = useCallback((beli: number, bounty: number) => {
    setProgress((prev) => ({
      ...prev,
      beli: prev.beli + beli,
      bounty: prev.bounty + bounty,
    }));
  }, []);

  const unlockFruit = useCallback((fruitId: string, cost: number): boolean => {
    let success = false;
    setProgress((prev) => {
      if (prev.unlockedFruitIds.includes(fruitId) || prev.beli < cost) {
        return prev;
      }
      success = true;
      return {
        ...prev,
        beli: prev.beli - cost,
        unlockedFruitIds: [...prev.unlockedFruitIds, fruitId],
        equippedFruitId: fruitId,
        fruitMastery: { ...prev.fruitMastery, [fruitId]: prev.fruitMastery[fruitId] || 1 },
      };
    });
    return success;
  }, []);

  const equipFruit = useCallback((fruitId: string) => {
    setProgress((prev) => {
      if (!prev.unlockedFruitIds.includes(fruitId)) return prev;
      return { ...prev, equippedFruitId: fruitId };
    });
  }, []);

  const awakenFruit = useCallback((fruitId: string) => {
    setProgress((prev) => {
      if (prev.awakenedFruitIds.includes(fruitId)) return prev;
      return {
        ...prev,
        awakenedFruitIds: [...prev.awakenedFruitIds, fruitId],
        highScores: {
          ...prev.highScores,
          awakeningCompleted: prev.highScores.awakeningCompleted + 1,
        },
      };
    });
  }, []);

  const updateHighScore = useCallback(
    (key: keyof PlayerProgress['highScores'], value: number, mode: 'max' | 'inc' = 'max') => {
      setProgress((prev) => ({
        ...prev,
        highScores: {
          ...prev.highScores,
          [key]: mode === 'inc' ? prev.highScores[key] + value : Math.max(prev.highScores[key], value),
        },
      }));
    },
    []
  );

  const toggleSound = useCallback(() => {
    setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  const resetProgress = useCallback(() => {
    setProgress(DEFAULT_PROGRESS);
  }, []);

  return {
    progress,
    recordAnswer,
    addRewards,
    unlockFruit,
    equipFruit,
    awakenFruit,
    updateHighScore,
    toggleSound,
    resetProgress,
  };
}

