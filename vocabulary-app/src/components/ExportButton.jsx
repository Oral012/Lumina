import React, { useState, useRef, useEffect } from 'react';
import { getMasteryLevel } from '../utils/mastery';

export function ExportButton({ allWords, filteredWords }) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef(null);

  // Close menu on click outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const downloadFile = (content, filename, mimeType) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    setIsOpen(false);
  };

  const exportCSV = (data) => {
    const headers = ['word', 'meaning', 'tone', 'examples', 'collocations', 'similar_words', 'mastery_level', 'date_saved'];
    
    const rows = data.map(item => {
      const examples = (item.examples || []).map(e => e.en).join('; ');
      const collocations = (item.collocations || []).join('; ');
      const similarWords = (item.similarWords || []).map(s => s.word).join('; ');
      const dateSaved = new Date(item.savedAt || Date.now()).toISOString();
      const mastery = getMasteryLevel(item);

      const rowData = [
        item.word,
        item.meaning,
        item.tone || 'Neutral',
        examples,
        collocations,
        similarWords,
        mastery,
        dateSaved
      ];

      // Escape quotes and wrap in quotes to handle commas inside text
      return rowData.map(val => {
        const str = String(val || '').replace(/"/g, '""');
        return `"${str}"`;
      }).join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    downloadFile(csvContent, 'lumina_flashcards.csv', 'text/csv;charset=utf-8;');
  };

  const exportAnki = (data) => {
    const rows = data.map(item => {
      const examples = (item.examples || []).map(e => e.en).join('. ');
      const backContent = `${item.meaning || ''}. ${examples}`.trim().replace(/\n/g, ' ');
      const frontContent = item.word.trim();
      return `${frontContent}\t${backContent}`;
    });

    const txtContent = rows.join('\n');
    downloadFile(txtContent, 'lumina_anki_deck.txt', 'text/plain;charset=utf-8;');
  };

  const isFiltered = filteredWords.length !== allWords.length;

  return (
    <div className="relative" ref={menuRef}>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="px-md py-2 border border-surface-variant bg-surface-container text-on-surface rounded-xl font-label-lg restful-shadow hover:bg-surface-variant/30 transition-colors flex items-center gap-1"
      >
        <span className="material-symbols-outlined text-[18px]">download</span>
        Export {isFiltered ? filteredWords.length : allWords.length} cards
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full mt-2 w-64 bg-surface-container-high border border-surface-variant rounded-xl shadow-lg overflow-hidden z-50 animate-in fade-in zoom-in-95 duration-200">
          
          {isFiltered && (
            <>
              <div className="p-2 border-b border-surface-variant/30 text-label-xs font-bold text-outline uppercase tracking-widest bg-surface-container-low">
                Export Filtered ({filteredWords.length})
              </div>
              <button 
                onClick={() => exportCSV(filteredWords)}
                className="w-full text-left px-4 py-3 text-body-sm hover:bg-surface-variant/50 transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">table_chart</span>
                Filtered as CSV
              </button>
              <button 
                onClick={() => exportAnki(filteredWords)}
                className="w-full text-left px-4 py-3 text-body-sm hover:bg-surface-variant/50 transition-colors flex items-center gap-2"
              >
                <span className="material-symbols-outlined text-[16px]">style</span>
                Filtered as Anki Deck
              </button>
            </>
          )}

          <div className="p-2 border-y border-surface-variant/30 text-label-xs font-bold text-outline uppercase tracking-widest bg-surface-container-low">
            Export All Library ({allWords.length})
          </div>
          <button 
            onClick={() => exportCSV(allWords)}
            className="w-full text-left px-4 py-3 text-body-sm hover:bg-surface-variant/50 transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">table_chart</span>
            All as CSV
          </button>
          <button 
            onClick={() => exportAnki(allWords)}
            className="w-full text-left px-4 py-3 text-body-sm hover:bg-surface-variant/50 transition-colors flex items-center gap-2"
          >
            <span className="material-symbols-outlined text-[16px]">style</span>
            All as Anki Deck
          </button>

        </div>
      )}
    </div>
  );
}
