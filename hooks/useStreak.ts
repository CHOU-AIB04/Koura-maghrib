import { useEffect } from 'react';
import { useUserStore } from '../store/userStore';

export function useStreak() {
  const { profile, incrementStreak, resetStreak, updateProfile } = useUserStore();

  useEffect(() => {
    if (!profile) return;

    const today = new Date().toISOString().split('T')[0];
    const lastPlayed = profile.last_played_date;

    if (!lastPlayed) return;

    const lastDate = new Date(lastPlayed);
    const todayDate = new Date(today);
    const diffDays = Math.floor((todayDate.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24));

    if (diffDays > 1) {
      resetStreak();
      updateProfile({ streak: 0 });
    }
  }, [profile?.last_played_date]);

  const recordDailyPlay = async () => {
    if (!profile) return;

    const today = new Date().toISOString().split('T')[0];
    if (profile.last_played_date === today) return;

    incrementStreak();
    await updateProfile({
      streak: profile.streak + 1,
      last_played_date: today,
    });
  };

  return { recordDailyPlay, streak: profile?.streak ?? 0 };
}
