import React, { useState, useEffect } from 'react';
import { useAIProvider } from './hooks/useAIProvider';
import { useLibrary } from './hooks/useLibrary';
import { useProgress } from './hooks/useProgress';
import { useHistory } from './hooks/useHistory';
import { useAchievements } from './hooks/useAchievements';
import { Sidebar } from './components/Sidebar';
import { SettingsPanel } from './components/SettingsPanel';
import { SearchArea } from './components/SearchArea';
import { WordCard } from './components/WordCard';
import { ExampleSentences } from './components/ExampleSentences';
import { NuanceComparison } from './components/NuanceComparison';
import { CommonCollocations } from './components/CommonCollocations';
import { Library } from './components/Library';
import { FlashcardReview } from './components/FlashcardReview';
import { Profile } from './components/Profile';
import { WordOfTheDay } from './components/WordOfTheDay';

export default function App() {
  const ai = useAIProvider();
  const library = useLibrary();
  const progressObj = useProgress();
  const historyObj = useHistory();
  const achievementsObj = useAchievements();
  
  const [activeTab, setActiveTab] = useState('discover');

  // Evaluate achievements on state changes
  useEffect(() => {
    achievementsObj.evaluate({
      historyCount: historyObj.history.length,
      savedWords: library.savedWords,
      currentStreak: progressObj.progress.currentStreak,
      reviewHistory: library.reviewHistory,
      progress: progressObj.progress
    });
  }, [
    historyObj.history.length, 
    library.savedWords, 
    progressObj.progress.currentStreak, 
    library.reviewHistory, 
    progressObj.progress.wordsSearchedToday
  ]); // eslint-disable-line react-hooks/exhaustive-deps

  // Log searches and save to history
  useEffect(() => {
    if (ai.data) {
      progressObj.logSearch();
      historyObj.saveToHistory(ai.data);
    }
  }, [ai.data]); // eslint-disable-line react-hooks/exhaustive-deps

  const getMobileNavClass = (tabId) => {
    return activeTab === tabId 
      ? "flex flex-col items-center gap-xs text-primary cursor-pointer" 
      : "flex flex-col items-center gap-xs text-on-surface-variant cursor-pointer";
  };

  return (
    <div className="min-h-screen bg-background text-on-surface antialiased flex selection:bg-primary-fixed selection:text-on-primary-fixed">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="flex-1 md:ml-64 min-h-screen flex flex-col">
        {/* Header */}
        <header className="flex justify-between items-center w-full px-md py-4 max-w-[1440px] mx-auto sticky top-0 bg-background/80 backdrop-blur-md z-30">
          <div className="md:hidden">
            <span className="text-display-lg text-primary text-[24px]">Lumina Vocab</span>
          </div>
          <div className="hidden md:block"></div>
          <div className="flex items-center gap-md">
            <SettingsPanel ai={ai} />
            <button className="flex items-center justify-center w-10 h-10 rounded-full hover:bg-surface-variant transition-colors">
              <span className="material-symbols-outlined text-on-surface-variant hover:text-primary">account_circle</span>
            </button>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 max-w-[1200px] w-full mx-auto px-margin-mobile md:px-margin-desktop py-lg pb-32">
          
          {activeTab === 'discover' && (
            <>
              <SearchArea onSearch={ai.queryWord} isLoading={ai.isLoading} />

              {ai.error && (
                <div className="max-w-[800px] mx-auto p-md bg-error-container text-on-error-container rounded-xl mb-xl border border-error/20">
                  <p className="text-body-md">{ai.error}</p>
                </div>
              )}

              {!ai.data && !ai.isLoading && (
                <WordOfTheDay 
                  library={library} 
                  onSelectWord={(wordData) => {
                    ai.setData(wordData);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }} 
                />
              )}

              {ai.data && (
                <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 ease-out">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-md items-start">
                    
                    {/* Main Definition & Examples */}
                    <div className="md:col-span-8 space-y-md">
                      <WordCard data={ai.data} library={library} />
                      <ExampleSentences examples={ai.data.examples} />
                    </div>

                    {/* Sidebar Info */}
                    <div className="md:col-span-4 space-y-md">
                      <NuanceComparison similarWords={ai.data.similarWords} />
                      <CommonCollocations collocations={ai.data.collocations} />
                    </div>
                  </div>
                </div>
              )}
            </>
          )}

          {activeTab === 'library' && (
            <Library 
              savedWords={library.savedWords} 
              removeWord={library.removeWord} 
              onStartReview={() => setActiveTab('review')} 
            />
          )}

          {activeTab === 'review' && (
            <FlashcardReview 
              savedWords={library.savedWords}
              updateWordReview={library.updateWordReview}
              onFinish={() => setActiveTab('library')}
            />
          )}

          {activeTab === 'profile' && (
            <Profile 
              historyObj={historyObj} 
              progressObj={progressObj}
              library={library}
              achievementsObj={achievementsObj}
              onLoadHistory={(data) => {
                ai.setData(data);
                setActiveTab('discover');
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }} 
            />
          )}
          
          {activeTab === 'rituals' && (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <span className="material-symbols-outlined text-[48px] text-primary/30 mb-md">spa</span>
              <h2 className="text-headline-md text-on-surface-variant">Rituals</h2>
              <p className="text-body-md text-outline">Coming soon. Set daily habits.</p>
            </div>
          )}

        </div>
      </main>

      {/* Bottom Nav for Mobile */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-surface px-margin-mobile py-base flex justify-around items-center z-50 restful-shadow border-t border-surface-variant/20">
        <a onClick={(e) => { e.preventDefault(); setActiveTab('discover'); }} className={getMobileNavClass('discover')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'discover' ? "'FILL' 1" : "'FILL' 0" }}>search</span>
          <span className="text-label-sm">Discover</span>
        </a>
        <a onClick={(e) => { e.preventDefault(); setActiveTab('library'); }} className={getMobileNavClass('library')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'library' ? "'FILL' 1" : "'FILL' 0" }}>auto_stories</span>
          <span className="text-label-sm">Library</span>
        </a>
        <a onClick={(e) => { e.preventDefault(); setActiveTab('rituals'); }} className={getMobileNavClass('rituals')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'rituals' ? "'FILL' 1" : "'FILL' 0" }}>spa</span>
          <span className="text-label-sm">Rituals</span>
        </a>
        <a onClick={(e) => { e.preventDefault(); setActiveTab('profile'); }} className={getMobileNavClass('profile')}>
          <span className="material-symbols-outlined" style={{ fontVariationSettings: activeTab === 'profile' ? "'FILL' 1" : "'FILL' 0" }}>person</span>
          <span className="text-label-sm">Profile</span>
        </a>
      </nav>
    </div>
  );
}
