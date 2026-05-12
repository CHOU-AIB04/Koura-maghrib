import { create } from 'zustand';
import type { Country, GameMode, GameState, Question } from '../types';
import { TIMER_DURATION } from '../lib/gameEngine';
import { calculateScore } from '../lib/scoring';

interface GameStore extends GameState {
  eliminatedOptions: number[];

  initGame: (questions: Question[], mode: GameMode, country?: Country, club?: string) => void;
  selectAnswer: (index: number) => void;
  nextQuestion: () => void;
  tickTimer: () => void;
  expireQuestion: () => void;
  useFiftyFifty: (eliminated: number[]) => void;
  useSkip: () => void;
  addExtraTime: () => void;
  resetGame: () => void;
  setTimeLeft: (time: number) => void;
}

const initialState: GameState & { eliminatedOptions: number[] } = {
  questions: [],
  currentIndex: 0,
  score: 0,
  correctAnswers: 0,
  wrongAnswers: 0,
  combo: 0,
  bestCombo: 0,
  selectedAnswer: null,
  isAnswered: false,
  timeLeft: TIMER_DURATION,
  lifelines: { fiftyFifty: 3, skip: 3, extraTime: 3 },
  startTime: 0,
  responseTimes: [],
  mode: 'solo',
  country: null,
  club: null,
  xpEarned: 0,
  eliminatedOptions: [],
};

export const useGameStore = create<GameStore>((set, get) => ({
  ...initialState,

  initGame: (questions, mode, country, club) =>
    set({
      ...initialState,
      questions,
      mode,
      country: country ?? null,
      club: club ?? null,
      startTime: Date.now(),
      timeLeft: TIMER_DURATION,
    }),

  selectAnswer: (index) => {
    const { isAnswered, questions, currentIndex, combo, bestCombo, score, correctAnswers, wrongAnswers, xpEarned, startTime, responseTimes } = get();
    if (isAnswered) return;

    const question = questions[currentIndex];
    if (!question) return;

    const elapsed = (Date.now() - startTime) / 1000;
    const responseTime = Math.min(elapsed, TIMER_DURATION);
    const isCorrect = index === question.correct;

    const newCombo = isCorrect ? combo + 1 : 0;
    const newBestCombo = Math.max(bestCombo, newCombo);

    let newScore = score;
    let newXpEarned = xpEarned;
    let newCorrect = correctAnswers;
    let newWrong = wrongAnswers;

    if (isCorrect) {
      const result = calculateScore(responseTime, combo, question.difficulty);
      newScore += result.total;
      newXpEarned += result.xpEarned;
      newCorrect++;
    } else {
      newWrong++;
    }

    set({
      selectedAnswer: index,
      isAnswered: true,
      combo: newCombo,
      bestCombo: newBestCombo,
      score: newScore,
      correctAnswers: newCorrect,
      wrongAnswers: newWrong,
      xpEarned: newXpEarned,
      responseTimes: [...responseTimes, responseTime],
    });
  },

  nextQuestion: () => {
    const { currentIndex, questions } = get();
    if (currentIndex + 1 >= questions.length) return;
    set({
      currentIndex: currentIndex + 1,
      selectedAnswer: null,
      isAnswered: false,
      timeLeft: TIMER_DURATION,
      eliminatedOptions: [],
      startTime: Date.now(),
    });
  },

  tickTimer: () => {
    const { timeLeft, isAnswered } = get();
    if (isAnswered) return;
    if (timeLeft <= 0) {
      get().expireQuestion();
      return;
    }
    set({ timeLeft: timeLeft - 1 });
  },

  expireQuestion: () => {
    const { isAnswered, wrongAnswers, responseTimes } = get();
    if (isAnswered) return;
    set({
      isAnswered: true,
      selectedAnswer: -1,
      combo: 0,
      wrongAnswers: wrongAnswers + 1,
      responseTimes: [...responseTimes, TIMER_DURATION],
    });
  },

  useFiftyFifty: (eliminated) => {
    const { lifelines } = get();
    if (lifelines.fiftyFifty <= 0) return;
    set({
      lifelines: { ...lifelines, fiftyFifty: lifelines.fiftyFifty - 1 },
      eliminatedOptions: eliminated,
    });
  },

  useSkip: () => {
    const { lifelines } = get();
    if (lifelines.skip <= 0) return;
    set({ lifelines: { ...lifelines, skip: lifelines.skip - 1 } });
    get().nextQuestion();
  },

  addExtraTime: () => {
    const { lifelines, timeLeft } = get();
    if (lifelines.extraTime <= 0) return;
    set({
      lifelines: { ...lifelines, extraTime: lifelines.extraTime - 1 },
      timeLeft: Math.min(timeLeft + 10, TIMER_DURATION + 10),
    });
  },

  resetGame: () => set(initialState),

  setTimeLeft: (time) => set({ timeLeft: time }),
}));
