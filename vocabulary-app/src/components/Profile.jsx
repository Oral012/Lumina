import React, { useState, useMemo } from 'react';
import { StatCard } from './StatCard';
import { AchievementCard } from './AchievementCard';
import { BarChartWidget, LineChartWidget, DonutChartWidget } from './LearningChart';
import { getMasteryBreakdown } from '../utils/mastery';
import { ACHIEVEMENTS_DATA } from '../hooks/useAchievements';

// Helper to generate past N days array
const getPastDays = (days) => {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    result.push(d.toDateString());
  }
  return result;
};

export function Profile({ historyObj, progressObj, library, achievementsObj, onLoadHistory }) {
  const { history, clearHistory } = historyObj;
  const { progress } = progressObj;
  const { savedWords, reviewHistory } = library;
  const { achievements } = achievementsObj;

  const [timeframe, setTimeframe] = useState(7); // 7 or 30

  // 1. Calculate top stats
  const totalSearches = history.length;
  const totalSaved = savedWords.length;
  const currentStreak = progress?.currentStreak || 0;
  const masteryBreakdown = getMasteryBreakdown(savedWords);
  const totalMastered = masteryBreakdown['Mastered'] || 0;

  // 2. Generate Chart Data
  const chartData = useMemo(() => {
    const days = getPastDays(timeframe);
    
    // Group searches by date
    const searchesByDate = {};
    history.forEach(item => {
      const dateStr = new Date(item.searchedAt).toDateString();
      searchesByDate[dateStr] = (searchesByDate[dateStr] || 0) + 1;
    });

    // Group reviews by date and calculate accuracy
    const reviewsByDate = {};
    reviewHistory.forEach(item => {
      const dateStr = new Date(item.timestamp).toDateString();
      if (!reviewsByDate[dateStr]) {
        reviewsByDate[dateStr] = { total: 0, correct: 0 };
      }
      reviewsByDate[dateStr].total += 1;
      // Rating 0 = Forgot, 1 = Hard, 2 = Good, 3 = Easy
      if (item.rating >= 2) {
        reviewsByDate[dateStr].correct += 1;
      }
    });

    return days.map(dayStr => {
      // Formatting date for display (e.g. "May 13")
      const displayDate = dayStr.split(' ').slice(1, 3).join(' ');
      
      const searches = searchesByDate[dayStr] || 0;
      const revs = reviewsByDate[dayStr] || { total: 0, correct: 0 };
      const accuracy = revs.total > 0 ? Math.round((revs.correct / revs.total) * 100) : null;

      return {
        date: displayDate,
        searches,
        reviews: revs.total,
        accuracy // Can be null if no reviews that day
      };
    });
  }, [history, reviewHistory, timeframe]);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out max-w-[1000px] mx-auto w-full pb-xl space-y-xl">
      <header className="mb-md">
        <h2 className="text-display-lg text-primary mb-1">Learning Dashboard</h2>
        <p className="text-body-lg text-on-surface-variant">Track your progress and mastery.</p>
      </header>

      {/* Stats Overview */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-sm md:gap-md">
        <StatCard title="Total Searched" value={totalSearches} icon="search" />
        <StatCard title="Total Saved" value={totalSaved} icon="save" />
        <StatCard title="Current Streak" value={currentStreak} icon="local_fire_department" highlight />
        <StatCard title="Words Mastered" value={totalMastered} icon="verified" />
      </section>

      {/* Charts Section */}
      <section>
        <div className="flex justify-between items-center mb-md">
          <h3 className="text-headline-md text-on-surface">Activity</h3>
          <div className="flex bg-surface-container rounded-lg p-1 border border-surface-variant">
            <button 
              onClick={() => setTimeframe(7)}
              className={`px-3 py-1 text-label-sm rounded-md transition-all ${timeframe === 7 ? 'bg-surface-variant text-on-surface-variant shadow-sm' : 'text-outline hover:text-on-surface'}`}
            >
              7 Days
            </button>
            <button 
              onClick={() => setTimeframe(30)}
              className={`px-3 py-1 text-label-sm rounded-md transition-all ${timeframe === 30 ? 'bg-surface-variant text-on-surface-variant shadow-sm' : 'text-outline hover:text-on-surface'}`}
            >
              30 Days
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-md mb-md">
          <BarChartWidget title="Words Searched" data={chartData} dataKey="searches" color="#7699a8" />
          <BarChartWidget title="Flashcards Reviewed" data={chartData} dataKey="reviews" color="#ac8f73" />
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-md">
          <div className="lg:col-span-2">
            <LineChartWidget title="Review Accuracy" data={chartData} dataKey="accuracy" color="#4f6448" />
          </div>
          <div className="lg:col-span-1">
            <DonutChartWidget title="Mastery Breakdown" data={masteryBreakdown} />
          </div>
        </div>
      </section>

      {/* Achievements Section */}
      <section>
        <h3 className="text-headline-md text-on-surface mb-md">Achievements</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-md">
          {ACHIEVEMENTS_DATA.map(ach => (
            <AchievementCard 
              key={ach.id}
              title={ach.title}
              desc={ach.desc}
              icon={ach.icon}
              unlockedAt={achievements[ach.id]}
            />
          ))}
        </div>
      </section>

      {/* History Section (moved to bottom) */}
      <section className="pt-lg border-t border-surface-variant/30">
        <div className="flex justify-between items-end mb-md">
          <h3 className="text-headline-md text-on-surface">Search History</h3>
          {history.length > 0 && (
            <button 
              onClick={clearHistory}
              className="px-md py-2 text-label-sm border border-error/50 text-error rounded-xl hover:bg-error/10 transition-colors"
            >
              Clear History
            </button>
          )}
        </div>
        
        {history.length === 0 ? (
          <div className="text-center py-xl border border-dashed border-outline-variant rounded-xl bg-surface-container-lowest">
            <span className="material-symbols-outlined text-[32px] text-surface-variant mb-sm">history</span>
            <p className="text-body-md text-on-surface-variant">Your history is empty.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
            {history.map((item, i) => (
              <div 
                key={i} 
                onClick={() => onLoadHistory(item)}
                className="bg-surface-container-lowest border border-surface-variant rounded-xl p-sm px-md hover:border-primary transition-colors cursor-pointer flex justify-between items-center group"
              >
                <div>
                  <span className="text-label-lg text-primary capitalize block">{item.word}</span>
                  <span className="text-label-sm text-outline">{new Date(item.searchedAt).toLocaleDateString()}</span>
                </div>
                <span className="material-symbols-outlined text-surface-variant group-hover:text-primary transition-colors text-[20px]">
                  arrow_forward
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
