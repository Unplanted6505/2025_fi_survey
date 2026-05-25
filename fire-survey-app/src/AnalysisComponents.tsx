import React from 'react';
import _ from 'lodash';

export const formatCurrency = (val: any) => {
  const n = Number(val);
  if (isNaN(n)) return '';
  if (Math.abs(n) >= 1000000) return `$${(n / 1000000).toFixed(1)}M`;
  if (Math.abs(n) >= 1000) return `$${(n / 1000).toFixed(0)}k`;
  return `$${n.toFixed(0)}`;
};

export const formatPercent = (val: any) => {
  const n = Number(val);
  if (isNaN(n)) return '';
  return `${n.toFixed(1)}%`;
};

export const getMedian = (arr: any) => {
  if (!Array.isArray(arr)) return 0;
  const clean = arr.filter((v: any) => v !== null && typeof v === 'number' && !isNaN(v));
  if (clean.length === 0) return 0;
  const sorted = _.sortBy(clean);
  const n = sorted.length;
  return n % 2 === 0 ? (sorted[n/2 - 1] + sorted[n/2]) / 2 : sorted[Math.floor(n/2)];
};

interface FoldProps {
  title: string;
  description: string;
  children: React.ReactNode;
}

export const Fold: React.FC<FoldProps> = ({ title, description, children }) => (
  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow">
    <div className="p-6 border-b border-slate-100 dark:border-slate-800">
      <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">{description}</p>
    </div>
    <div className="p-6 h-[300px] w-full">
      {children}
    </div>
  </div>
);
