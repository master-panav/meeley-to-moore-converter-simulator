/**
 * Top Context Header
 * Shows the active machine and its validation status, with JSON import/export and theme toggle.
 */

import React, { useRef } from 'react';
import { Upload, Download, Moon, Sun } from 'lucide-react';
import clsx from 'clsx';
import { useMachineStore } from '../../store/useMachineStore';
import { exportMachineToJson, parseAndValidateMachineJson } from '../../core/serializer';

export const Header: React.FC = () => {
  const { activeMachine, validationReport, theme, toggleTheme, loadMachine, setView } = useMachineStore();

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJson = () => {
    const jsonStr = exportMachineToJson(activeMachine);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeMachine.id || 'machine'}_definition.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      const parsed = parseAndValidateMachineJson(content);
      if (parsed.success) {
        loadMachine(parsed.machine);
      } else {
        alert(
          `Could not import this file:\n${parsed.errors.map((err) => `• ${err.message}`).join('\n')}`
        );
      }
    };
    reader.readAsText(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const errorCount = validationReport.errors.length;
  const ghostButton =
    'flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white transition-colors';

  return (
    <header className="h-14 flex-shrink-0 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 px-6 flex items-center justify-between gap-6 select-none">
      <input type="file" ref={fileInputRef} onChange={handleFileChange} accept=".json" className="hidden" />

      {/* Active machine */}
      <div className="flex items-center gap-3 min-w-0">
        <span className="shrink-0 px-1.5 py-0.5 rounded text-[11px] font-medium border border-slate-300 text-slate-700 dark:border-slate-600 dark:text-slate-200">
          {activeMachine.type === 'MEALY' ? 'Mealy' : 'Moore'}
        </span>
        <span className="text-sm font-medium text-slate-900 dark:text-white truncate" title={activeMachine.name}>
          {activeMachine.name}
        </span>
        <button
          onClick={() => setView('editor')}
          title={errorCount ? 'Open the machine editor to fix the problems' : 'Machine is valid'}
          className={clsx(
            'shrink-0 flex items-center gap-1.5 text-xs rounded px-1.5 py-0.5 transition-colors',
            errorCount
              ? 'text-rose-700 dark:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50'
              : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
          )}
        >
          <span
            className={clsx('w-1.5 h-1.5 rounded-full', errorCount ? 'bg-rose-500' : 'bg-emerald-500')}
            aria-hidden="true"
          />
          {errorCount ? `${errorCount} problem${errorCount > 1 ? 's' : ''}` : 'Valid'}
        </button>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 shrink-0">
        <button onClick={() => fileInputRef.current?.click()} title="Load a machine from a JSON file" className={ghostButton}>
          <Upload className="w-3.5 h-3.5" />
          <span>Import</span>
        </button>
        <button onClick={handleExportJson} title="Save this machine as JSON" className={ghostButton}>
          <Download className="w-3.5 h-3.5" />
          <span>Export</span>
        </button>
        <span className="w-px h-5 bg-slate-200 dark:bg-slate-700 mx-1" aria-hidden="true" />
        <button
          onClick={toggleTheme}
          title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          className="h-8 w-8 grid place-items-center rounded-md text-slate-500 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
        >
          {theme === 'light' ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
};
