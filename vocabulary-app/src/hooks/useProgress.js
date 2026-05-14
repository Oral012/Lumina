import { useState, useEffect } from 'react';

export function useProgress() {
  const [dailyGoal, setDailyGoal] = useState(() => parseInt(localStorage.getItem('lumina_daily_goal') || '10', 10));
  
  const [progress, setProgress] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem('lumina_progress'));
      if (saved) return saved;
    } catch {}
    return { currentStreak: 0, lastStreakDate: null, wordsSearchedToday: 0, lastSearchDate: null };
  });

  useEffect(() => {
    localStorage.setItem('lumina_daily_goal', dailyGoal.toString());
  }, [dailyGoal]);

  useEffect(() => {
    localStorage.setItem('lumina_progress', JSON.stringify(progress));
  }, [progress]);

  // On mount, reset wordsSearchedToday if it's a new day
  useEffect(() => {
    const todayStr = new Date().toDateString();
    if (progress.lastSearchDate && progress.lastSearchDate !== todayStr) {
      setProgress(prev => ({ ...prev, wordsSearchedToday: 0 }));
    }
  }, []);

  const logSearch = () => {
    const today = new Date();
    const todayStr = today.toDateString();
    
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toDateString();

    setProgress(prev => {
      let newStreak = prev.currentStreak;
      let newWordsToday = prev.wordsSearchedToday;

      if (prev.lastStreakDate === todayStr) {
        // Already searched today, streak maintained
        newWordsToday += 1;
      } else if (prev.lastStreakDate === yesterdayStr) {
        // Streak continues
        newStreak += 1;
        newWordsToday = 1;
      } else {
        // Streak broken or first time
        newStreak = 1;
        newWordsToday = 1;
      }

      return {
        currentStreak: newStreak,
        lastStreakDate: todayStr,
        wordsSearchedToday: newWordsToday,
        lastSearchDate: todayStr
      };
    });
  };

  return { dailyGoal, setDailyGoal, progress, logSearch };
}
