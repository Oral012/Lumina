import React from 'react';

export function CommonCollocations({ collocations }) {
  if (!collocations || collocations.length === 0) return null;

  return (
    <div className="bg-surface-container-high rounded-xl p-md restful-shadow border border-surface-variant/50 mb-md">
      <h3 className="text-label-lg text-on-surface mb-md border-b border-outline-variant/30 pb-2">Common Word Combinations</h3>
      <div className="flex flex-wrap gap-2">
        {collocations.map((colloc, i) => (
          <span key={i} className="px-3 py-2 bg-surface-container-lowest rounded-lg text-body-sm text-on-surface-variant restful-shadow border border-surface-variant/20">
            {colloc}
          </span>
        ))}
      </div>
    </div>
  );
}
