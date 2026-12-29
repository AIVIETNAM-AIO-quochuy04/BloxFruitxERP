import rawQuestions from '../data/questions.json';
import { ERPQuestion, GameFilterConfig, QuestionProgress } from '../types';

export const ALL_QUESTIONS: ERPQuestion[] = rawQuestions as ERPQuestion[];

export function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getFilteredQuestions(
  filter: GameFilterConfig,
  stats: Record<number, QuestionProgress>
): ERPQuestion[] {
  let pool = ALL_QUESTIONS;

  if (filter.chapter !== 'all') {
    pool = pool.filter((q) => q.chapter === filter.chapter);
  }
  if (filter.difficulty !== 'all') {
    pool = pool.filter((q) => q.difficulty === filter.difficulty);
  }
  if (filter.onlyWrong) {
    const wrongOnes = pool.filter((q) => {
      const s = stats[q.id];
      return s && (s.lastResult === 'wrong' || (s.wrong > 0 && s.streak === 0));
    });
    if (wrongOnes.length > 0) {
      pool = wrongOnes;
    }
  }

  return pool.length > 0 ? pool : ALL_QUESTIONS;
}

/**
 * Prioritizes unseen and previously missed questions while keeping variety via shuffling.
 */
export function buildSmartDeck(
  pool: ERPQuestion[],
  stats: Record<number, QuestionProgress>,
  count?: number
): ERPQuestion[] {
  const wrong: ERPQuestion[] = [];
  const unseen: ERPQuestion[] = [];
  const mastered: ERPQuestion[] = [];

  for (const q of pool) {
    const s = stats[q.id];
    if (!s || s.attempts === 0) {
      unseen.push(q);
    } else if (s.wrong > s.correct || s.streak === 0) {
      wrong.push(q);
    } else {
      mastered.push(q);
    }
  }

  const ordered = [...shuffleArray(wrong), ...shuffleArray(unseen), ...shuffleArray(mastered)];
  return count ? ordered.slice(0, count) : ordered;
}

export function getMasterySummary(stats: Record<number, QuestionProgress>) {
  const total = ALL_QUESTIONS.length;
  let mastered = 0;
  let needsReview = 0;
  let unseen = 0;

  for (const q of ALL_QUESTIONS) {
    const s = stats[q.id];
    if (!s || s.attempts === 0) {
      unseen++;
    } else if (s.correct > 0 && s.streak >= 1) {
      mastered++;
    } else {
      needsReview++;
    }
  }

  return { total, mastered, needsReview, unseen };
}

