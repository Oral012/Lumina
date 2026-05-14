import { useState, useEffect } from 'react';

export function useLibrary() {
  const [savedWords, setSavedWords] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lumina_library')) || [];
    } catch {
      return [];
    }
  });

  const [reviewHistory, setReviewHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lumina_review_history')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('lumina_library', JSON.stringify(savedWords));
  }, [savedWords]);

  useEffect(() => {
    localStorage.setItem('lumina_review_history', JSON.stringify(reviewHistory));
  }, [reviewHistory]);

  const saveWord = (wordData) => {
    if (!wordData || !wordData.word) return;
    
    setSavedWords(prev => {
      const exists = prev.some(item => item.word.toLowerCase() === wordData.word.toLowerCase());
      if (exists) return prev;
      
      const newWord = {
        ...wordData,
        savedAt: new Date().toISOString(),
        interval: 0,
        easeFactor: 2.5,
        repetitions: 0,
        nextReview: Date.now()
      };
      return [newWord, ...prev];
    });
  };

  const removeWord = (wordToRemove) => {
    setSavedWords(prev => prev.filter(item => item.word.toLowerCase() !== wordToRemove.toLowerCase()));
  };

  const updateWordReview = (wordString, rating) => {
    // rating: 0 (Forgot), 1 (Hard), 2 (Good), 3 (Easy)
    setSavedWords(prev => prev.map(item => {
      if (item.word.toLowerCase() !== wordString.toLowerCase()) return item;

      let { interval = 0, easeFactor = 2.5, repetitions = 0 } = item;

      if (rating === 0) {
        repetitions = 0;
        interval = 1;
      } else {
        repetitions += 1;
        if (repetitions === 1) {
          interval = 1;
        } else if (repetitions === 2) {
          interval = 6;
        } else {
          interval = Math.round(interval * easeFactor);
        }

        const q = rating === 1 ? 3 : rating === 2 ? 4 : 5;
        easeFactor = easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02));
        if (easeFactor < 1.3) easeFactor = 1.3;
      }

      const nextReview = Date.now() + interval * 24 * 60 * 60 * 1000;

      return {
        ...item,
        interval,
        easeFactor,
        repetitions,
        nextReview
      };
    }));

    setReviewHistory(prev => [...prev, {
      word: wordString,
      rating,
      timestamp: Date.now()
    }]);
  };

  return {
    savedWords,
    reviewHistory,
    saveWord,
    removeWord,
    updateWordReview
  };
}
