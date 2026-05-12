import { useEffect, useRef, useCallback } from 'react';
import { useGameStore } from '../store/gameStore';

export function useGameTimer(onExpire: () => void) {
  const { timeLeft, isAnswered, tickTimer, expireQuestion } = useGameStore();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const hasExpiredRef = useRef(false);

  const stopTimer = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    hasExpiredRef.current = false;
    intervalRef.current = setInterval(() => {
      const { timeLeft: current, isAnswered: answered } = useGameStore.getState();
      if (answered) {
        stopTimer();
        return;
      }
      if (current <= 1) {
        stopTimer();
        if (!hasExpiredRef.current) {
          hasExpiredRef.current = true;
          expireQuestion();
          onExpire();
        }
      } else {
        tickTimer();
      }
    }, 1000);
  }, [stopTimer, expireQuestion, tickTimer, onExpire]);

  useEffect(() => {
    if (isAnswered) {
      stopTimer();
    }
  }, [isAnswered, stopTimer]);

  useEffect(() => {
    return () => stopTimer();
  }, [stopTimer]);

  return { startTimer, stopTimer, timeLeft };
}
