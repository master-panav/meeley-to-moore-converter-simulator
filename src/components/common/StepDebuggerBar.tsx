/**
 * Step-by-Step Conversion Control Bar
 * Narrates conversion steps with Play/Pause, Back/Next (also ← / → keys), speed, and a scrubber.
 */

import React, { useEffect } from 'react';
import { Play, Pause, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import clsx from 'clsx';
import { ConversionStep } from '../../core/types';

export interface StepDebuggerBarProps {
  steps: ConversionStep[];
  currentStepIndex: number;
  isPlaying: boolean;
  speedMs: number;
  onNext: () => void;
  onPrev: () => void;
  onReset: () => void;
  onTogglePlay: () => void;
  onSpeedChange: (speedMs: number) => void;
  onGoToStep: (index: number) => void;
}

type EdgeRef = { from: string; input: string; to: string };

/**
 * What the converted machine looks like after `index` steps: which states and transitions
 * have been constructed so far (null = everything, i.e. conversion complete).
 */
export function conversionProgress(steps: ConversionStep[], index: number) {
  const current = steps[index];
  if (!current || current.type === 'CONVERSION_COMPLETE') {
    return { builtStates: null as string[] | null, builtEdges: null as EdgeRef[] | null, newStates: [] as string[] };
  }
  const states = new Set<string>();
  const edges: EdgeRef[] = [];
  for (const s of steps.slice(0, index + 1)) {
    if (s.type === 'CONVERSION_COMPLETE' || s.type === 'CAPTURE_INITIAL_OUTPUT') continue;
    s.highlightConvertedStates.forEach((q) => states.add(q));
    edges.push(...s.highlightConvertedEdges);
  }
  const newStates =
    current.type === 'CREATE_INITIAL_STATE' || current.type === 'SPLIT_STATE_CREATED'
      ? current.highlightConvertedStates
      : [];
  return { builtStates: Array.from(states), builtEdges: edges, newStates };
}

const iconButton =
  'h-8 w-8 grid place-items-center rounded-md text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white disabled:opacity-35 disabled:hover:bg-transparent transition-colors';

export const StepDebuggerBar: React.FC<StepDebuggerBarProps> = ({
  steps,
  currentStepIndex,
  isPlaying,
  speedMs,
  onNext,
  onPrev,
  onReset,
  onTogglePlay,
  onSpeedChange,
  onGoToStep,
}) => {
  // Autoplay
  useEffect(() => {
    if (!isPlaying) return;
    const timer = setInterval(onNext, speedMs);
    return () => clearInterval(timer);
  }, [isPlaying, speedMs, onNext]);

  // ← / → keyboard stepping (ignored while typing in a field)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        onNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        onPrev();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onNext, onPrev]);

  const currentStep = steps[currentStepIndex];
  if (!currentStep) return null;
  const isLast = currentStepIndex === steps.length - 1;

  return (
    <section
      aria-label="Conversion steps"
      className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg"
    >
      <div className="px-4 pt-3.5 pb-3 flex items-start justify-between gap-6">
        <div className="min-w-0" aria-live="polite">
          <div className="text-[11px] font-medium text-slate-400 tabular-nums">
            Step {currentStepIndex + 1} of {steps.length}
          </div>
          <h2 className="mt-0.5 text-[15px] font-semibold text-slate-900 dark:text-white font-mono tracking-tight">
            {currentStep.title}
          </h2>
          <p className="mt-1 text-[13px] leading-relaxed text-slate-600 dark:text-slate-400 max-w-3xl">
            {currentStep.explanation}
          </p>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button onClick={onReset} title="Back to step 1" aria-label="Back to step 1" className={iconButton}>
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            onClick={onPrev}
            disabled={currentStepIndex === 0}
            title="Previous step (←)"
            aria-label="Previous step"
            className={iconButton}
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            onClick={onTogglePlay}
            disabled={isLast && !isPlaying}
            title={isPlaying ? 'Pause' : 'Play all remaining steps'}
            className="h-8 px-3 mx-0.5 rounded-md bg-indigo-600 hover:bg-indigo-700 disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-current" />}
            {isPlaying ? 'Pause' : 'Play'}
          </button>
          <button
            onClick={onNext}
            disabled={isLast}
            title="Next step (→)"
            aria-label="Next step"
            className={iconButton}
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <select
            value={speedMs}
            onChange={(e) => onSpeedChange(Number(e.target.value))}
            aria-label="Playback speed"
            className="ml-1 h-8 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 px-1.5 cursor-pointer"
          >
            <option value={1400}>Slow</option>
            <option value={800}>Normal</option>
            <option value={400}>Fast</option>
          </select>
        </div>
      </div>

      {/* Scrubber */}
      <div className="px-4 pb-3 flex items-center gap-[3px]">
        {steps.map((s, idx) => (
          <button
            key={idx}
            onClick={() => onGoToStep(idx)}
            title={`Step ${idx + 1}: ${s.title}`}
            aria-label={`Go to step ${idx + 1}`}
            className="flex-1 py-1.5 group"
          >
            <span
              className={clsx(
                'block h-1 rounded-full transition-colors',
                idx === currentStepIndex
                  ? 'bg-indigo-600'
                  : idx < currentStepIndex
                  ? 'bg-indigo-200 dark:bg-indigo-900'
                  : 'bg-slate-200 dark:bg-slate-700 group-hover:bg-slate-300'
              )}
            />
          </button>
        ))}
      </div>
    </section>
  );
};
