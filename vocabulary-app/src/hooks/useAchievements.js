import { useState, useEffect } from 'react';
import { getMasteryLevel, MASTERY_LEVELS } from '../utils/mastery';

export const ACHIEVEMENTS_DATA = [
  { id: 'first_word', icon: 'search', title: 'First Word', desc: 'Search your first word.' },
  { id: 'word_collector', icon: 'save', title: 'Word Collector', desc: 'Save 10 flashcards to your library.' },
  { id: 'dedicated', icon: 'local_fire_department', title: 'Dedicated Learner', desc: 'Reach a 7-day learning streak.' },
  { id: 'expert', icon: 'workspace_premium', title: 'Vocabulary Expert', desc: 'Master 50 words.' },
  { id: 'consistent', icon: 'calendar_month', title: 'Consistent', desc: 'Review flashcards on 30 different days.' },
  { id: 'polyglot', icon: 'language', title: 'Polyglot', desc: 'Search 100 unique words.' },
  { id: 'perfect_week', icon: 'ads_click', title: 'Perfect Week', desc: 'Hit your daily word goal 7 days in a row.' }
];

export function useAchievements() {
  const [achievements, setAchievements] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lumina_achievements')) || {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    localStorage.setItem('lumina_achievements', JSON.stringify(achievements));
  }, [achievements]);

  const unlock = (id) => {
    setAchievements(prev => {
      if (prev[id]) return prev;
      return { ...prev, [id]: new Date().toISOString() };
    });
  };

  const evaluate = (stats) => {
    if (!stats) return;
    
    if (stats.historyCount >= 1) unlock('first_word');
    if (stats.historyCount >= 100) unlock('polyglot');
    if (stats.savedWords?.length >= 10) unlock('word_collector');
    if (stats.progress?.currentStreak >= 7) unlock('dedicated');
    
    if (stats.savedWords) {
      const mastered = stats.savedWords.filter(w => getMasteryLevel(w) === MASTERY_LEVELS.MASTERED).length;
      if (mastered >= 50) unlock('expert');
    }

    if (stats.reviewHistory) {
      const uniqueDays = new Set(stats.reviewHistory.map(r => new Date(r.timestamp).toDateString())).size;
      if (uniqueDays >= 30) unlock('consistent');
    }
    
    if (stats.progress?.perfectDaysStreak >= 7) {
      unlock('perfect_week');
    }
  };

  return { achievements, evaluate };
}
