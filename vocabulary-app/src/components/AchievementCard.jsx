import React from 'react';

export function AchievementCard({ title, desc, icon, unlockedAt }) {
  const isUnlocked = !!unlockedAt;

  return (
    <div className={`rounded-2xl p-md border flex flex-col items-center text-center transition-all h-full ${
      isUnlocked 
        ? 'bg-primary/5 border-primary/20 restful-shadow' 
        : 'bg-surface-container-lowest border-surface-variant/50 opacity-70 grayscale'
    }`}>
      <div className={`w-14 h-14 rounded-full flex items-center justify-center mb-sm ${
        isUnlocked ? 'bg-primary text-on-primary' : 'bg-surface-variant text-on-surface-variant'
      }`}>
        <span className="material-symbols-outlined text-[28px]" style={{ fontVariationSettings: isUnlocked ? "'FILL' 1" : "'FILL' 0" }}>
          {isUnlocked ? icon : 'lock'}
        </span>
      </div>
      <h4 className={`text-headline-sm mb-xs ${isUnlocked ? 'text-primary' : 'text-on-surface-variant'}`}>{title}</h4>
      <p className="text-body-sm text-outline mb-sm flex-1">{desc}</p>
      
      {isUnlocked && (
        <div className="mt-auto pt-sm border-t border-primary/10 w-full text-label-xs text-primary/70 uppercase tracking-widest">
          Unlocked {new Date(unlockedAt).toLocaleDateString()}
        </div>
      )}
    </div>
  );
}
