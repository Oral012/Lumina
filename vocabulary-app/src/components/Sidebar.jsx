import React from 'react';

export function Sidebar({ activeTab, setActiveTab, progressObj }) {
  const getNavClass = (tabId) => {
    const baseClass = "flex items-center gap-sm px-md py-sm rounded-xl transition-all cursor-pointer ";
    return activeTab === tabId 
      ? baseClass + "bg-primary-container text-on-primary-container font-semibold scale-[0.98]" 
      : baseClass + "text-on-surface-variant hover:bg-surface-variant";
  };

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 flex-col p-md z-40 bg-surface-container-low shadow-sm hidden md:flex">
      <div className="mb-xl px-sm">
        <h1 className="text-display-lg text-primary">Lumina</h1>
        <p className="text-label-sm text-on-surface-variant/70 uppercase tracking-widest">Mindful Learning</p>
      </div>
      
      <nav className="flex-1 space-y-2">
        <a onClick={(e) => { e.preventDefault(); setActiveTab('discover'); }} className={getNavClass('discover')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'discover' ? "'FILL' 1" : "'FILL' 0" }}>search</span>
          <span className="text-label-lg">Discover</span>
        </a>
        <a onClick={(e) => { e.preventDefault(); setActiveTab('library'); }} className={getNavClass('library')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'library' ? "'FILL' 1" : "'FILL' 0" }}>auto_stories</span>
          <span className="text-label-lg">Library</span>
        </a>
        <a onClick={(e) => { e.preventDefault(); setActiveTab('rituals'); }} className={getNavClass('rituals')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'rituals' ? "'FILL' 1" : "'FILL' 0" }}>spa</span>
          <span className="text-label-lg">Rituals</span>
        </a>
        <a onClick={(e) => { e.preventDefault(); setActiveTab('profile'); }} className={getNavClass('profile')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'profile' ? "'FILL' 1" : "'FILL' 0" }}>person</span>
          <span className="text-label-lg">Profile</span>
        </a>
      </nav>

      <div className="mt-auto space-y-md">
        {progressObj && (
          <div className="bg-surface-container rounded-xl p-sm restful-shadow">
            <div className="flex items-center justify-between mb-xs">
              <span className="text-label-sm font-bold text-on-surface-variant flex items-center gap-1">
                🔥 {progressObj.progress.currentStreak} Day Streak
              </span>
            </div>
            
            <div className="mt-sm">
              <div className="flex items-center justify-between text-label-sm text-outline mb-1">
                <span>Daily Goal</span>
                <span>{progressObj.progress.wordsSearchedToday} / {progressObj.dailyGoal}</span>
              </div>
              <div className="w-full h-2 bg-surface-variant rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary transition-all duration-500 ease-out"
                  style={{ width: `${Math.min(100, (progressObj.progress.wordsSearchedToday / progressObj.dailyGoal) * 100)}%` }}
                ></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
