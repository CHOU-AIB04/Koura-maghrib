import type { LevelInfo, LevelName, ScoreResult } from '../types';

export const LEVELS: LevelInfo[] = [
  { name: 'مبتدئ', minXp: 0, maxXp: 499, color: '#6E7681' },
  { name: 'مشجع', minXp: 500, maxXp: 1199, color: '#0A4A2E' },
  { name: 'خبير', minXp: 1200, maxXp: 2499, color: '#1D4ED8' },
  { name: 'محترف', minXp: 2500, maxXp: 4999, color: '#7C3AED' },
  { name: 'أسطورة', minXp: 5000, maxXp: 9999, color: '#C9972B' },
  { name: 'نجم المغرب', minXp: 10000, maxXp: Infinity, color: '#E53935' },
];

export const BASE_SCORE = 100;
export const SPEED_BONUS_FAST = 50;
export const SPEED_BONUS_MEDIUM = 25;
export const COMBO_THRESHOLD_DOUBLE = 2;
export const COMBO_THRESHOLD_TRIPLE = 5;
export const XP_PER_POINT = 0.1;

export function calculateScore(
  responseTime: number,
  combo: number,
  difficulty: 1 | 2 | 3
): ScoreResult {
  const difficultyMultiplier = difficulty === 3 ? 1.5 : difficulty === 2 ? 1.25 : 1;
  const baseScore = Math.round(BASE_SCORE * difficultyMultiplier);

  let speedBonus = 0;
  if (responseTime < 5) speedBonus = SPEED_BONUS_FAST;
  else if (responseTime < 10) speedBonus = SPEED_BONUS_MEDIUM;

  let comboMultiplier = 1;
  if (combo >= COMBO_THRESHOLD_TRIPLE) comboMultiplier = 3;
  else if (combo >= COMBO_THRESHOLD_DOUBLE) comboMultiplier = 2;
  else if (combo >= 1) comboMultiplier = 1.5;

  const rawTotal = (baseScore + speedBonus) * comboMultiplier;
  const total = Math.round(rawTotal);
  const xpEarned = Math.round(total * XP_PER_POINT);

  return { baseScore, speedBonus, comboMultiplier, total, xpEarned };
}

export function getLevelForXp(xp: number): LevelInfo {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) return LEVELS[i];
  }
  return LEVELS[0];
}

export function getLevelNumber(xp: number): number {
  for (let i = LEVELS.length - 1; i >= 0; i--) {
    if (xp >= LEVELS[i].minXp) return i + 1;
  }
  return 1;
}

export function getXpProgressInLevel(xp: number): { current: number; max: number; percent: number } {
  const level = getLevelForXp(xp);
  const current = xp - level.minXp;
  const max = level.maxXp === Infinity ? 10000 : level.maxXp - level.minXp;
  const percent = Math.min(current / max, 1);
  return { current, max, percent };
}

export function getLevelName(xp: number): LevelName {
  return getLevelForXp(xp).name;
}

export function getComboLabel(combo: number): string {
  if (combo >= 5) return 'x3 🔥🔥🔥';
  if (combo >= 2) return 'x2 🔥🔥';
  if (combo >= 1) return 'x1.5 🔥';
  return '';
}

export function formatScore(score: number): string {
  return score.toLocaleString('ar-MA');
}

export function calculateAvgResponseTime(times: number[]): number {
  if (times.length === 0) return 0;
  return times.reduce((a, b) => a + b, 0) / times.length;
}

export function getRatingLabel(correctPercent: number): string {
  if (correctPercent >= 90) return 'ممتاز 🌟';
  if (correctPercent >= 70) return 'جيد جداً ✨';
  if (correctPercent >= 50) return 'جيد 👍';
  if (correctPercent >= 30) return 'متوسط';
  return 'يحتاج تحسين';
}
