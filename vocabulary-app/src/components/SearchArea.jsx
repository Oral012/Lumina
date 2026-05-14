import React, { useState } from 'react';

export function SearchArea({ onSearch, isLoading }) {
  const [input, setInput] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input.trim());
    }
  };

  return (
    <section className="mb-xl text-center max-w-[800px] mx-auto">
      <h2 className="text-display-lg text-on-surface mb-lg">What shall we learn today?</h2>
      <form onSubmit={handleSubmit} className="relative group max-w-2xl mx-auto">
        <div className="absolute inset-y-0 left-md flex items-center pointer-events-none">
          <span className="material-symbols-outlined text-outline">search</span>
        </div>
        <input 
          type="text" 
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type a word to explore..." 
          className="w-full h-16 pl-xl pr-32 rounded-full border border-surface-variant/50 bg-surface-container-lowest text-body-lg focus:ring-2 focus:ring-primary/20 focus:bg-primary/5 transition-all restful-shadow outline-none placeholder:text-outline-variant"
          disabled={isLoading}
        />
        <div className="absolute inset-y-0 right-2 flex items-center">
          <button 
            type="submit"
            disabled={isLoading || !input.trim()}
            className="px-md py-sm bg-primary text-on-primary rounded-full text-label-lg disabled:opacity-50 transition-opacity flex items-center gap-xs"
          >
            {isLoading ? (
              <span className="material-symbols-outlined animate-spin text-[18px]">sync</span>
            ) : 'Explore'}
          </button>
        </div>
      </form>
    </section>
  );
}
