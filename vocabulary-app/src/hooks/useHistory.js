import { useState, useEffect } from 'react';

export function useHistory() {
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('lumina_history')) || [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem('lumina_history', JSON.stringify(history));
  }, [history]);

  const saveToHistory = (data) => {
    if (!data || !data.word) return;
    
    setHistory(prev => {
      // Remove it if it already exists so we can bump it to the top
      const filtered = prev.filter(item => item.word.toLowerCase() !== data.word.toLowerCase());
      const newHistory = [{
        ...data,
        searchedAt: new Date().toISOString()
      }, ...filtered];
      
      return newHistory.slice(0, 100); // Keep max 100 items
    });
  };

  const clearHistory = () => setHistory([]);

  return { history, saveToHistory, clearHistory };
}
