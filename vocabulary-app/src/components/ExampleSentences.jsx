import React from 'react';

export function ExampleSentences({ examples }) {
  if (!examples || examples.length === 0) return null;

  return (
    <div className="bg-surface-container-lowest rounded-xl p-md restful-shadow border border-surface-variant/30 mb-md">
      <h3 className="text-headline-sm text-on-surface mb-md flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">format_quote</span>
        Example Sentences
      </h3>
      <ul className="space-y-sm">
        {examples.map((example, i) => (
          <li key={i} className="p-sm bg-surface rounded-lg border-l-4 border-secondary/30 group flex justify-between items-start gap-2">
            <p className="text-body-md italic text-on-surface-variant flex-1">"{example}"</p>
            <button 
              onClick={() => {
                if ('speechSynthesis' in window) {
                  window.speechSynthesis.cancel();
                  window.speechSynthesis.speak(new SpeechSynthesisUtterance(example));
                }
              }}
              className="text-primary opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-surface-variant"
              title="Listen to sentence"
            >
              <span className="material-symbols-outlined text-[20px]" style={{ fontVariationSettings: "'FILL' 1" }}>volume_up</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
