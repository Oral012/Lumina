export const MASTERY_LEVELS = {
  NEW: 'New',
  LEARNING: 'Learning',
  FAMILIAR: 'Familiar',
  MASTERED: 'Mastered'
};

export const MASTERY_COLORS = {
  [MASTERY_LEVELS.NEW]: 'text-on-surface-variant bg-surface-variant/30',
  [MASTERY_LEVELS.LEARNING]: 'text-secondary bg-secondary/10',
  [MASTERY_LEVELS.FAMILIAR]: 'text-tertiary bg-tertiary/10',
  [MASTERY_LEVELS.MASTERED]: 'text-primary bg-primary/10'
};

export const MASTERY_ICONS = {
  [MASTERY_LEVELS.NEW]: 'eco', // Seedling/Leaf
  [MASTERY_LEVELS.LEARNING]: 'menu_book',
  [MASTERY_LEVELS.FAMILIAR]: 'visibility', // or something else
  [MASTERY_LEVELS.MASTERED]: 'verified' // Star/Verified
};

export function getMasteryLevel(wordObj) {
  if (!wordObj || typeof wordObj.repetitions === 'undefined') return MASTERY_LEVELS.NEW;
  
  const { repetitions, easeFactor } = wordObj;
  
  if (repetitions === 0) return MASTERY_LEVELS.NEW;
  if (repetitions >= 1 && repetitions <= 3) return MASTERY_LEVELS.LEARNING;
  if (repetitions >= 4 && repetitions <= 6) return MASTERY_LEVELS.FAMILIAR;
  if (repetitions >= 7 && easeFactor >= 2.5) return MASTERY_LEVELS.MASTERED;
  
  // Fallback for edge cases where easeFactor dropped but repetitions is high
  return MASTERY_LEVELS.FAMILIAR;
}

export function getMasteryBreakdown(savedWords) {
  const breakdown = {
    [MASTERY_LEVELS.NEW]: 0,
    [MASTERY_LEVELS.LEARNING]: 0,
    [MASTERY_LEVELS.FAMILIAR]: 0,
    [MASTERY_LEVELS.MASTERED]: 0
  };
  
  if (!savedWords) return breakdown;

  savedWords.forEach(word => {
    breakdown[getMasteryLevel(word)]++;
  });
  
  return breakdown;
}
