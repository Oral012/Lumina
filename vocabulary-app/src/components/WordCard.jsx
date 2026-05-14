import React from 'react';

export function WordCard({ data, library }) {
  if (!data) return null;

  const { word, pronunciation, meaning, tone, partOfSpeech } = data;

  const isSaved = library?.savedWords?.some(w => w.word.toLowerCase() === word.toLowerCase());

  const handleBookmarkClick = () => {
    if (isSaved) {
      library.removeWord(word);
    } else {
      library.saveWord(data);
    }
  };

  // Determine tone styling
  const toneLower = (tone || '').toLowerCase();
  let toneClass = "bg-primary/15 text-primary border-primary/20";
  let toneIcon = "info";
  
  if (toneLower.includes('positive')) {
    toneClass = "bg-secondary/15 text-secondary border-secondary/20";
    toneIcon = "stars";
  } else if (toneLower.includes('negative')) {
    toneClass = "bg-error/15 text-error border-error/20";
    toneIcon = "warning";
  } else if (toneLower.includes('formal')) {
    toneClass = "bg-tertiary/15 text-tertiary border-tertiary/20";
    toneIcon = "account_balance";
  }

  return (
    <div className="bg-surface-container-low rounded-xl p-lg restful-shadow border border-surface-variant/50 relative overflow-hidden mb-md">
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-sm">
          <div className="flex items-center gap-sm">
            <span className="text-label-sm uppercase tracking-widest text-primary opacity-70">
              {partOfSpeech || 'Word of the Day'}
            </span>
            {library && (
              <button 
                onClick={handleBookmarkClick}
                className={`p-1 rounded-full transition-colors flex items-center justify-center ${isSaved ? 'text-primary bg-primary/10' : 'text-on-surface-variant hover:bg-surface-variant'}`}
                title={isSaved ? "Remove Bookmark" : "Save Bookmark"}
              >
                <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: isSaved ? "'FILL' 1" : "'FILL' 0" }}>
                  bookmark
                </span>
              </button>
            )}
          </div>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full border ${toneClass}`}>
            <span className="material-symbols-outlined text-[16px]" style={{ fontVariationSettings: "'FILL' 1" }}>{toneIcon}</span>
            <span className="text-label-sm">{tone}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3 mb-xs">
          <h2 className="text-display-lg text-on-surface capitalize">{word}</h2>
          <button 
            onClick={() => {
              if ('speechSynthesis' in window) {
                window.speechSynthesis.cancel(); // stop previous
                window.speechSynthesis.speak(new SpeechSynthesisUtterance(word));
              }
            }}
            className="text-primary hover:text-secondary transition-colors p-2 rounded-full hover:bg-surface-variant flex items-center justify-center"
            title="Listen to pronunciation"
          >
            <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: "'FILL' 1" }}>volume_up</span>
          </button>
        </div>
        <p className="text-label-lg text-primary-container mb-md">{pronunciation}</p>
        <p className="text-body-lg text-on-surface-variant leading-relaxed">
          {meaning}
        </p>
      </div>
      
      {/* Subtle Abstract Background Graphic */}
      <div className="absolute -right-20 -top-20 w-64 h-64 bg-primary/5 rounded-full blur-3xl"></div>
    </div>
  );
}
