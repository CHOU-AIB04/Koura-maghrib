import type { Country, GameMode, Question } from '../types';
import { moroccoQuestions } from '../data/questions/morocco';
import { algeriaQuestions } from '../data/questions/algeria';
import { tunisiaQuestions } from '../data/questions/tunisia';

export const QUESTION_COUNT_SOLO = 10;
export const QUESTION_COUNT_CLUB = 15;
export const QUESTION_COUNT_DAILY = 10;
export const QUESTION_COUNT_NATIONS = 20;
export const QUESTION_COUNT_VERSUS = 10;
export const TIMER_DURATION = 15;
export const EXTRA_TIME_BONUS = 10;

function seededRandom(seed: number) {
  let s = seed;
  return function () {
    s = (s * 1103515245 + 12345) & 0x7fffffff;
    return s / 0x7fffffff;
  };
}

function shuffleWithSeed<T>(arr: T[], seed: number): T[] {
  const rng = seededRandom(seed);
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function getQuestionsForCountry(country: Country): Question[] {
  switch (country) {
    case 'MA': return moroccoQuestions;
    case 'DZ': return algeriaQuestions;
    case 'TN': return tunisiaQuestions;
  }
}

export function getAllQuestions(): Question[] {
  return [...moroccoQuestions, ...algeriaQuestions, ...tunisiaQuestions];
}

export function getQuestionsForMode(
  mode: GameMode,
  options: { country?: Country; club?: string } = {}
): Question[] {
  switch (mode) {
    case 'solo': {
      const pool = options.country
        ? getQuestionsForCountry(options.country)
        : getAllQuestions();
      return shuffle(pool).slice(0, QUESTION_COUNT_SOLO);
    }
    case 'club': {
      const pool = options.country
        ? getQuestionsForCountry(options.country)
        : getAllQuestions();
      const clubQuestions = options.club
        ? pool.filter((q) => q.club === options.club)
        : pool;
      const general = pool.filter((q) => !q.club);
      const combined = [...shuffle(clubQuestions).slice(0, 10), ...shuffle(general).slice(0, 5)];
      return shuffle(combined).slice(0, QUESTION_COUNT_CLUB);
    }
    case 'daily': {
      return getDailyQuestions();
    }
    case 'nations': {
      const ma = shuffle(moroccoQuestions).slice(0, 7);
      const dz = shuffle(algeriaQuestions).slice(0, 7);
      const tn = shuffle(tunisiaQuestions).slice(0, 6);
      return shuffle([...ma, ...dz, ...tn]).slice(0, QUESTION_COUNT_NATIONS);
    }
    case 'versus': {
      const pool = options.country
        ? getQuestionsForCountry(options.country)
        : getAllQuestions();
      return shuffle(pool).slice(0, QUESTION_COUNT_VERSUS);
    }
  }
}

export function getDailyQuestions(): Question[] {
  const today = new Date();
  const seed = today.getFullYear() * 10000 + (today.getMonth() + 1) * 100 + today.getDate();
  const all = getAllQuestions();
  return shuffleWithSeed(all, seed).slice(0, QUESTION_COUNT_DAILY);
}

export function applyFiftyFifty(
  question: Question,
  currentEliminated: number[]
): number[] {
  const wrongIndices = ([0, 1, 2, 3] as const)
    .filter((i) => i !== question.correct && !currentEliminated.includes(i));
  const toEliminate = shuffle([...wrongIndices]).slice(0, 2);
  return [...currentEliminated, ...toEliminate];
}

export function validateScore(
  score: number,
  correctAnswers: number,
  questionCount: number,
  elapsedTime: number
): boolean {
  const maxPossibleScore = questionCount * (100 + 50) * 3 * 1.5;
  if (score > maxPossibleScore) return false;
  if (correctAnswers > questionCount) return false;
  if (elapsedTime < questionCount * 2) return false;
  return true;
}

export function generateChallengeCode(): string {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  return Array.from({ length: 6 }, () => chars[Math.floor(Math.random() * chars.length)]).join('');
}
