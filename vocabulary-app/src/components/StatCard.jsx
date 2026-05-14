import React from 'react';

export function StatCard({ title, value, icon, trend, highlight }) {
  return (
    <div className={`bg-surface-container-low border ${highlight ? 'border-primary/50' : 'border-surface-variant'} rounded-2xl p-md restful-shadow flex flex-col`}>
      <div className="flex justify-between items-start mb-sm">
        <span className="text-label-sm text-on-surface-variant uppercase tracking-widest">{title}</span>
        <span className={`material-symbols-outlined text-[20px] ${highlight ? 'text-primary' : 'text-surface-variant'}`}>{icon}</span>
      </div>
      <div className="flex items-end gap-2 mt-auto">
        <span className="text-display-md text-on-surface leading-none">{value}</span>
        {trend && (
          <span className="text-label-sm text-secondary mb-1">+{trend}</span>
        )}
      </div>
    </div>
  );
}
