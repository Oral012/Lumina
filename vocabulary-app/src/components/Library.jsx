import React, { useState } from 'react';
import { getMasteryBreakdown, getMasteryLevel, MASTERY_LEVELS, MASTERY_ICONS, MASTERY_COLORS } from '../utils/mastery';
import { ExportButton } from './ExportButton';

export function Library({ savedWords = [], removeWord, onStartReview }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [masteryFilter, setMasteryFilter] = useState('All');
  const [sortOrder, setSortOrder] = useState('date_desc');

  const getToneStyle = (tone = '') => {
    const toneLower = tone.toLowerCase();
    if (toneLower.includes('positive')) return 'bg-[#4f6448] bg-opacity-[0.15] text-secondary';
    if (toneLower.includes('negative')) return 'bg-[#ba1a1a] bg-opacity-[0.15] text-error';
    if (toneLower.includes('formal')) return 'bg-[#ac8f73] bg-opacity-[0.15] text-tertiary';
    return 'bg-[#7699a8] bg-opacity-[0.15] text-primary';
  };

  const now = Date.now();
  const dueCards = savedWords.filter(w => w.nextReview <= now);
  
  let filteredWords = savedWords.filter(w => {
    const matchesSearch = w.word.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          w.meaning.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMastery = masteryFilter === 'All' || getMasteryLevel(w) === masteryFilter;
    return matchesSearch && matchesMastery;
  });

  filteredWords = filteredWords.sort((a, b) => {
    if (sortOrder === 'date_desc') {
      return new Date(b.savedAt || 0).getTime() - new Date(a.savedAt || 0).getTime();
    } else if (sortOrder === 'alpha') {
      return a.word.localeCompare(b.word);
    } else if (sortOrder === 'next_review') {
      return (a.nextReview || 0) - (b.nextReview || 0);
    } else if (sortOrder === 'mastery') {
      const order = { [MASTERY_LEVELS.NEW]: 0, [MASTERY_LEVELS.LEARNING]: 1, [MASTERY_LEVELS.FAMILIAR]: 2, [MASTERY_LEVELS.MASTERED]: 3 };
      return order[getMasteryLevel(b)] - order[getMasteryLevel(a)];
    }
    return 0;
  });

  const masteryBreakdown = getMasteryBreakdown(savedWords);

  return (
    <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out max-w-[800px] mx-auto w-full">
      <header className="mb-lg">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-md gap-4">
          <div>
            <h2 className="text-display-lg text-primary mb-1">Library</h2>
            <div className="flex flex-wrap items-center gap-3 mb-sm">
              <span className="px-3 py-1 bg-surface-variant text-on-surface-variant rounded-full text-label-sm font-bold">
                {savedWords.length} Total Cards
              </span>
              <span className={`px-3 py-1 rounded-full text-label-sm font-bold ${dueCards.length > 0 ? 'bg-primary-container text-on-primary-container' : 'bg-surface-variant text-on-surface-variant'}`}>
                {dueCards.length} Due Today
              </span>
            </div>
            {savedWords.length > 0 && (
              <p className="text-body-sm text-outline">
                Mastery: {masteryBreakdown[MASTERY_LEVELS.NEW]} New, {masteryBreakdown[MASTERY_LEVELS.LEARNING]} Learning, {masteryBreakdown[MASTERY_LEVELS.FAMILIAR]} Familiar, {masteryBreakdown[MASTERY_LEVELS.MASTERED]} Mastered
              </p>
            )}
          </div>
          
          <div className="flex items-center gap-sm">
            {savedWords.length > 0 && (
              <ExportButton allWords={savedWords} filteredWords={filteredWords} />
            )}
            {dueCards.length > 0 && (
              <button 
                onClick={onStartReview}
                className="px-md py-2 bg-primary text-on-primary rounded-xl font-label-lg restful-shadow hover:opacity-90 transition-opacity flex items-center gap-1"
              >
                <span className="material-symbols-outlined text-[18px]">play_arrow</span>
                Start Review
              </button>
            )}
          </div>
        </div>
        
        <div className="flex flex-col gap-sm py-sm w-full">
          <div className="flex flex-col sm:flex-row gap-sm w-full">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-on-surface-variant opacity-70">search</span>
              <input 
                type="text" 
                placeholder="Search your saved words..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 bg-surface-container rounded-lg border border-surface-variant text-body-md focus:outline-none focus:border-primary/50 transition-colors"
              />
            </div>
            
            <select 
              value={masteryFilter}
              onChange={(e) => setMasteryFilter(e.target.value)}
              className="px-sm py-2 bg-surface-container rounded-lg border border-surface-variant text-body-md focus:outline-none focus:border-primary/50 text-on-surface"
            >
              <option value="All">All Mastery</option>
              <option value={MASTERY_LEVELS.NEW}>🌱 New</option>
              <option value={MASTERY_LEVELS.LEARNING}>📖 Learning</option>
              <option value={MASTERY_LEVELS.FAMILIAR}>🔶 Familiar</option>
              <option value={MASTERY_LEVELS.MASTERED}>⭐ Mastered</option>
            </select>
            
            <select 
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="px-sm py-2 bg-surface-container rounded-lg border border-surface-variant text-body-md focus:outline-none focus:border-primary/50 text-on-surface"
            >
              <option value="date_desc">Date Saved</option>
              <option value="alpha">Alphabetical</option>
              <option value="next_review">Next Review Date</option>
              <option value="mastery">Mastery Level</option>
            </select>
          </div>
          
          <div className="text-label-sm text-outline mt-1">
            Showing {filteredWords.length} of {savedWords.length} cards
          </div>
        </div>
      </header>

      <section className="space-y-md">
        {savedWords.length === 0 ? (
          <div className="text-center py-xl border border-dashed border-outline-variant rounded-xl bg-surface-container-lowest">
            <span className="material-symbols-outlined text-[48px] text-surface-variant mb-md">auto_stories</span>
            <p className="text-body-lg text-on-surface-variant">Your library is currently empty.</p>
            <p className="text-body-sm text-outline mt-xs">Search for a word and bookmark it to build your deck.</p>
          </div>
        ) : filteredWords.length === 0 ? (
          <div className="text-center py-xl bg-surface-container-lowest rounded-xl">
            <p className="text-body-md text-on-surface-variant">No words match your search.</p>
          </div>
        ) : (
          filteredWords.map((item, i) => (
            <div key={i} className="bg-surface-container-lowest border border-surface-variant rounded-xl p-md restful-shadow hover:border-primary transition-all group cursor-pointer relative">
              <div className="flex justify-between items-start mb-sm">
                <div>
                  <h3 className="text-headline-md text-primary mb-xs capitalize">{item.word}</h3>
                  <div className="flex items-center gap-2">
                    <span className="text-label-sm text-outline uppercase tracking-widest">{item.partOfSpeech}</span>
                    <span className={`px-2 py-0.5 rounded text-xs font-bold flex items-center gap-1 ${MASTERY_COLORS[getMasteryLevel(item)]}`}>
                      <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>{MASTERY_ICONS[getMasteryLevel(item)]}</span>
                      {getMasteryLevel(item)}
                    </span>
                  </div>
                </div>
                <span className={`px-3 py-1 rounded-full text-label-sm ${getToneStyle(item.tone)}`}>
                  {item.tone || 'Neutral'}
                </span>
              </div>
              <p className="text-body-lg text-on-surface mb-md">{item.meaning}</p>
              <div className="flex items-center justify-between pt-sm border-t border-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="flex gap-md">
                  <button className="flex items-center gap-xs text-label-sm text-on-surface-variant hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[18px]">volume_up</span> Pronounce
                  </button>
                  <button className="flex items-center gap-xs text-label-sm text-on-surface-variant hover:text-primary transition-colors">
                    <span className="material-symbols-outlined text-[18px]">edit</span> Note
                  </button>
                </div>
                <button 
                  onClick={(e) => { e.stopPropagation(); removeWord(item.word); }}
                  className="text-error opacity-60 hover:opacity-100 transition-opacity"
                  title="Remove from Library"
                >
                  <span className="material-symbols-outlined text-[18px]">bookmark_remove</span>
                </button>
              </div>
            </div>
          ))
        )}

        {savedWords.length > 0 && (
          <div className="py-lg text-center">
            <button className="px-lg py-3 border-2 border-primary-fixed text-primary hover:bg-primary-fixed hover:text-on-primary-fixed transition-all rounded-xl text-label-lg">
              Load More Words
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
