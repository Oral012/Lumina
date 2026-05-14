import React, { useState, useEffect } from 'react';

export function FlashcardReview({ savedWords, updateWordReview, onFinish }) {
  const [queue, setQueue] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  useEffect(() => {
    const now = Date.now();
    const due = savedWords.filter(w => w.nextReview <= now);
    setQueue(due);
  }, []); // Initialize once on mount

  if (queue.length === 0 || currentIndex >= queue.length) {
    return (
      <div className="animate-in fade-in zoom-in-95 duration-500 ease-out flex flex-col items-center justify-center h-[60vh] text-center max-w-[500px] mx-auto">
        <div className="w-24 h-24 bg-primary-container rounded-full flex items-center justify-center mb-lg restful-shadow">
          <span className="material-symbols-outlined text-[48px] text-on-primary-container" style={{ fontVariationSettings: "'FILL' 1" }}>
            celebration
          </span>
        </div>
        <h2 className="text-display-lg text-primary mb-sm">You're All Caught Up!</h2>
        <p className="text-body-lg text-on-surface-variant mb-xl">
          Nothing to review today. Take a mindful breath, or discover some new words.
        </p>
        <button 
          onClick={onFinish}
          className="px-xl py-3 bg-primary text-on-primary rounded-xl font-label-lg restful-shadow hover:opacity-90 transition-opacity"
        >
          Return to Library
        </button>
      </div>
    );
  }

  const currentCard = queue[currentIndex];
  const progress = ((currentIndex) / queue.length) * 100;

  const handleRating = (rating) => {
    updateWordReview(currentCard.word, rating);
    if (currentIndex + 1 < queue.length) {
      setCurrentIndex(prev => prev + 1);
      setIsFlipped(false);
    } else {
      // Mark as finished
      setCurrentIndex(queue.length);
    }
  };

  return (
    <div className="max-w-[700px] mx-auto w-full animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
      {/* Header / Progress */}
      <div className="flex items-center justify-between mb-lg">
        <button 
          onClick={onFinish}
          className="flex items-center gap-2 text-on-surface-variant hover:text-primary transition-colors text-label-lg"
        >
          <span className="material-symbols-outlined text-[20px]">arrow_back</span>
          Exit Review
        </button>
        <div className="flex items-center gap-3">
          <div className="text-label-sm text-outline font-mono">
            {currentIndex + 1} / {queue.length}
          </div>
          <div className="w-32 h-2 bg-surface-variant rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300 ease-out" 
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Flashcard */}
      <div className="relative min-h-[400px] w-full perspective-1000 mb-lg">
        <div 
          className={`w-full h-full bg-surface-container-lowest rounded-2xl restful-shadow border border-surface-variant/50 p-xl flex flex-col transition-all duration-500`}
        >
          {/* Front (Always visible top part) */}
          <div className="text-center mb-lg">
            <span className="inline-block px-3 py-1 bg-surface-variant text-on-surface-variant rounded-full text-label-sm uppercase tracking-widest mb-sm">
              {currentCard.partOfSpeech}
            </span>
            <h2 className="text-display-lg text-on-surface mb-2 capitalize">{currentCard.word}</h2>
            <p className="text-headline-sm text-primary-container">{currentCard.pronunciation}</p>
          </div>

          {!isFlipped ? (
            <div className="flex-1 flex items-center justify-center border-t border-dashed border-outline-variant/30 mt-md pt-md">
              <button 
                onClick={() => setIsFlipped(true)}
                className="flex flex-col items-center gap-2 text-primary hover:text-on-primary-container transition-colors group p-lg"
              >
                <span className="material-symbols-outlined text-[32px] group-hover:-translate-y-1 transition-transform">flip</span>
                <span className="text-label-lg font-bold">Reveal Meaning</span>
              </button>
            </div>
          ) : (
            <div className="flex-1 animate-in fade-in slide-in-from-top-4 duration-300 border-t border-surface-variant/50 pt-md mt-sm">
              <div className="mb-md">
                <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider mb-2 bg-primary/10 text-primary`}>
                  Tone: {currentCard.tone || 'Neutral'}
                </span>
                <p className="text-headline-sm text-on-surface leading-relaxed">
                  {currentCard.meaning}
                </p>
              </div>
              
              {currentCard.examples && currentCard.examples.length > 0 && (
                <div className="bg-surface-container-low p-md rounded-xl border-l-4 border-secondary/50">
                  <p className="text-body-md italic text-on-surface-variant">
                    "{currentCard.examples[0]}"
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Controls */}
      <div className={`grid grid-cols-4 gap-sm transition-all duration-300 ${isFlipped ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
        <button 
          onClick={() => handleRating(0)}
          className="flex flex-col items-center justify-center p-md bg-error-container text-on-error-container rounded-xl hover:opacity-90 transition-opacity active:scale-95"
        >
          <span className="text-label-lg font-bold mb-1">Forgot</span>
          <span className="text-xs opacity-70">Again</span>
        </button>
        <button 
          onClick={() => handleRating(1)}
          className="flex flex-col items-center justify-center p-md bg-tertiary-container text-on-tertiary-container rounded-xl hover:opacity-90 transition-opacity active:scale-95"
        >
          <span className="text-label-lg font-bold mb-1">Hard</span>
          <span className="text-xs opacity-70">Soon</span>
        </button>
        <button 
          onClick={() => handleRating(2)}
          className="flex flex-col items-center justify-center p-md bg-secondary-container text-on-secondary-container rounded-xl hover:opacity-90 transition-opacity active:scale-95"
        >
          <span className="text-label-lg font-bold mb-1">Good</span>
          <span className="text-xs opacity-70">Later</span>
        </button>
        <button 
          onClick={() => handleRating(3)}
          className="flex flex-col items-center justify-center p-md bg-primary-fixed text-on-primary-fixed rounded-xl hover:opacity-90 transition-opacity active:scale-95"
        >
          <span className="text-label-lg font-bold mb-1">Easy</span>
          <span className="text-xs opacity-70">Much Later</span>
        </button>
      </div>
    </div>
  );
}
