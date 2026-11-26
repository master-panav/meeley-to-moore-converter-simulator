/**
 * Small shared presentational building blocks used across views, so every page
 * uses the same header, card, table-cell and legend styling.
 */

import React from 'react';
import clsx from 'clsx';

export const PageHeader: React.FC<{
  title: string;
  description: React.ReactNode;
  children?: React.ReactNode;
}> = ({ title, description, children }) => (
  <div className="flex flex-wrap items-end justify-between gap-4">
    <div className="max-w-3xl">
      <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">{title}</h1>
      <p className="mt-1 text-[13px] leading-relaxed text-slate-500 dark:text-slate-400">{description}</p>
    </div>
    {children}
  </div>
);

export const DiagramLegend: React.FC<{ showBuildState?: boolean }> = ({ showBuildState }) => (
  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
    <span className="flex items-center gap-1.5">
      <span className="w-3 h-3 rounded-full border-2 border-indigo-600 bg-indigo-50" /> current
    </span>
    {showBuildState && (
      <>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full border-2 border-amber-500 bg-amber-50" /> created in this step
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-3 h-3 rounded-full border border-slate-400 opacity-30" /> not built yet
        </span>
      </>
    )}
  </div>
);

export const Card: React.FC<{ title: string; meta?: React.ReactNode; children: React.ReactNode; className?: string }> = ({
  title,
  meta,
  children,
  className,
}) => (
  <section className={clsx('rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800', className)}>
    <div className="px-4 py-3 flex items-baseline justify-between gap-4 border-b border-slate-100 dark:border-slate-800">
      <h3 className="text-[13px] font-semibold text-slate-900 dark:text-white">{title}</h3>
      {meta && <span className="text-[11px] text-slate-400">{meta}</span>}
    </div>
    {children}
  </section>
);

export const thClass = 'px-4 py-2 text-left text-[11px] font-medium text-slate-500 dark:text-slate-400';
export const tdClass = 'px-4 py-2';

export const NotConvertible: React.FC<{ onFix: () => void }> = ({ onFix }) => (
  <div className="px-8 py-16 max-w-xl mx-auto text-center">
    <h1 className="text-lg font-semibold text-slate-900 dark:text-white">This machine can’t be converted yet</h1>
    <p className="mt-2 text-[13px] text-slate-500 dark:text-slate-400">
      The machine definition has problems (for example a missing transition or output). Fix them in the editor and
      the conversion will appear here.
    </p>
    <button
      onClick={onFix}
      className="mt-5 h-8 px-3 rounded-md bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 text-white text-xs font-medium"
    >
      Open the machine editor
    </button>
  </div>
);
