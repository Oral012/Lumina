import React from 'react';

export function NuanceComparison({ similarWords }) {
  if (!similarWords || similarWords.length === 0) return null;

  return (
    <section className="mt-md w-full">
      <div className="bg-surface-container-lowest rounded-xl p-lg restful-shadow border border-surface-variant/30">
        <h3 className="text-headline-sm text-on-surface mb-lg">Nuance Comparison</h3>
        <div className="flex flex-col gap-sm">
          {similarWords.map((item, i) => {
            // Alternate colors for variety (Primary, Tertiary, Neutral)
            let colorClass = "bg-primary/5 border-primary/20 text-primary";
            let icon = "light_mode";
            if (i % 3 === 1) {
              colorClass = "bg-tertiary/5 border-tertiary/20 text-tertiary";
              icon = "flare";
            } else if (i % 3 === 2) {
              colorClass = "bg-on-surface-variant/5 border-outline-variant/50 text-on-surface-variant";
              icon = "brightness_high";
            }

            return (
              <div key={i} className={`p-md rounded-xl border ${colorClass.split(' text-')[0]}`}>
                <div className={`flex items-center gap-2 mb-sm ${colorClass.split(' ')[2]}`}>
                  <span className="material-symbols-outlined text-[20px]">{icon}</span>
                  <span className="text-label-lg uppercase">{item.word}</span>
                </div>
                <p className="text-body-sm text-on-surface-variant">{item.nuance}</p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
