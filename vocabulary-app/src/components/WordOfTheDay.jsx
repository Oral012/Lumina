import React, { useState, useEffect } from 'react';

export function WordOfTheDay({ library, onSelectWord }) {
  const [wordData, setWordData] = useState(null);

  useEffect(() => {
    const today = new Date().toDateString();
    const storedWodStr = localStorage.getItem('lumina_wod');
    let storedWod = null;
    try {
      storedWod = JSON.parse(storedWodStr);
    } catch {}

    if (storedWod && storedWod.date === today) {
      setWordData(storedWod.data);
    } else {
      // Pick a new one
      let newWord = null;
      if (library?.savedWords?.length > 0) {
        const randomIndex = Math.floor(Math.random() * library.savedWords.length);
        newWord = library.savedWords[randomIndex];
      } else {
        newWord = {
          word: "Serendipity",
          pronunciation: "/ˌser.ənˈdip.ə.ti/",
          partOfSpeech: "Noun",
          meaning: "The occurrence and development of events by chance in a happy or beneficial way.",
          tone: "Positive",
          examples: ["We found the perfect little cafe by pure serendipity."],
          collocations: ["happy serendipity", "sheer serendipity", "pure serendipity"],
          similarWords: [{ word: "Fluke", nuance: "Implies a stroke of luck, rather than a happy discovery." }]
        };
      }
      
      setWordData(newWord);
      localStorage.setItem('lumina_wod', JSON.stringify({ date: today, data: newWord }));
    }
  }, [library?.savedWords?.length]); // Re-run if they add their first word

  if (!wordData) return null;

  return (
    <div 
      className="bg-surface-container-low border border-surface-variant rounded-2xl p-lg restful-shadow mb-xl cursor-pointer hover:border-primary transition-colors group relative overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500"
      onClick={() => onSelectWord(wordData)}
    >
      <div className="absolute right-0 top-0 w-32 h-32 bg-primary/5 rounded-bl-full pointer-events-none group-hover:bg-primary/10 transition-colors"></div>
      
      <div className="flex items-center gap-2 mb-md">
        <span className="material-symbols-outlined text-primary text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>wb_twilight</span>
        <span className="text-label-sm font-bold uppercase tracking-widest text-primary">Word of the Day</span>
      </div>
      
      <div className="flex justify-between items-start mb-sm relative z-10">
        <h2 className="text-display-lg text-on-surface capitalize">{wordData.word}</h2>
        <span className="material-symbols-outlined text-surface-variant group-hover:text-primary transition-colors">
          arrow_forward
        </span>
      </div>
      
      <p className="text-body-lg text-on-surface-variant mb-md max-w-2xl">
        {wordData.meaning}
      </p>
      
      {wordData.examples && wordData.examples.length > 0 && (
        <p className="text-body-sm italic text-outline border-l-2 border-primary/30 pl-sm">
          "{wordData.examples[0]}"
        </p>
      )}
    </div>
  );
}
