/**
 * Documentation, Theory & Viva Help View
 * Built-in reference manual featuring formal automata definitions, conversion algorithms,
 * asymptotic complexity tables, and 25 faculty viva Q&A cards.
 */

import React, { useState } from 'react';
import {
  BookOpen,
  HelpCircle,
  ChevronDown,
  ChevronUp,
  FileText,
  ShieldCheck,
  Cpu,
  Split,
  ArrowRightLeft,
  Network,
} from 'lucide-react';

interface VivaItem {
  id: number;
  question: string;
  answer: string;
  tag: 'Theory' | 'Mealy->Moore' | 'Moore->Mealy' | 'Testing' | 'Architecture';
}

const vivaItems: VivaItem[] = [
  {
    id: 1,
    question: 'What is the formal mathematical definition of a Mealy Machine?',
    answer:
      'A Mealy Machine is a 6-tuple M_e = (Q, Σ, Γ, δ, λ, q0) where Q is a finite set of states, Σ is the input alphabet, Γ is the output alphabet, δ: Q × Σ → Q is the transition function, λ: Q × Σ → Γ is the output function, and q0 ∈ Q is the initial state.',
    tag: 'Theory',
  },
  {
    id: 2,
    question: 'What is the formal mathematical definition of a Moore Machine?',
    answer:
      'A Moore Machine is a 6-tuple M_o = (Q, Σ, Γ, δ, λ, q0) where Q, Σ, Γ, δ, and q0 have standard automata definitions, but the output function λ: Q → Γ associates outputs directly with states rather than transitions.',
    tag: 'Theory',
  },
  {
    id: 3,
    question: 'Why do output sequences differ in length between Mealy and Moore machines on the same input?',
    answer:
      'A Mealy machine emits an output symbol only when an edge transition is traversed, producing k output symbols on length-k input. A Moore machine emits an output symbol at t=0 from its initial state before any input is consumed, followed by k outputs from traversed states, producing k+1 symbols.',
    tag: 'Theory',
  },
  {
    id: 4,
    question: 'What does "Output Equivalence Modulo Initial State" mean?',
    answer:
      'A Mealy machine M_e and a Moore machine M_o are equivalent if on every input string w ∈ Σ*, the Mealy output sequence equals the Moore post-initial output sequence obtained by discarding the single pre-input initial state output λ(q0).',
    tag: 'Theory',
  },
  {
    id: 5,
    question: 'Why is a dedicated initial state (q0, ⊥) mathematically mandatory in Mealy-to-Moore conversion?',
    answer:
      'Assigning an arbitrary symbol from Γ to the Moore initial state fabricates an output on empty input ε. Furthermore, if q0 has incoming transitions emitting different symbols, the machine at t=0 has executed no transitions and must be distinguished from subsequent re-entries into q0.',
    tag: 'Mealy->Moore',
  },
  {
    id: 6,
    question: 'How does state splitting work when converting Mealy to Moore?',
    answer:
      'For each state p, compute InOut(p) = {λ(q, a) | δ(q, a) = p}. If InOut(p) contains k distinct output symbols, state p splits into k Moore states (p, o) with output λ\'((p, o)) = o. Transitions entering p with output o are directed to (p, o).',
    tag: 'Mealy->Moore',
  },
  {
    id: 7,
    question: 'What is the maximum number of states in a converted Moore machine?',
    answer:
      'At most |Q| × |Γ| + 1 states (each original state paired with at most |Γ| outputs, plus the dedicated pre-input initial state (q0, ⊥)).',
    tag: 'Mealy->Moore',
  },
  {
    id: 8,
    question: 'What happens to the outgoing transitions from a split state (p, o)?',
    answer:
      'Every split state (p, o) faithfully inherits all outgoing transitions of the underlying Mealy state p: for each input a, δ\'((p, o), a) = (δ(p, a), λ(p, a)).',
    tag: 'Mealy->Moore',
  },
  {
    id: 9,
    question: 'Why does Moore-to-Mealy conversion never require state splitting?',
    answer:
      'Because each destination state p in a Moore machine already carries a single well-defined state output λ(p), every transition entering p can directly adopt λ(p) on its Mealy edge. The state set Q\' = Q is preserved unchanged.',
    tag: 'Moore->Mealy',
  },
  {
    id: 10,
    question: 'Why is the destination output rule λ\'(q, a) = λ(δ(q, a)) used instead of source output λ(q)?',
    answer:
      'Using the source state output λ(q) would lag the entire output sequence by one time step, emitting the output before entering the state and completely dropping the final output of the last state.',
    tag: 'Moore->Mealy',
  },
  {
    id: 11,
    question: 'What happens to the pre-input initial state output λ(q0) during Moore-to-Mealy conversion?',
    answer:
      'Because Mealy machines cannot emit outputs without traversing edges, λ(q0) cannot be placed on any transition. It is preserved in preInputInitialOutput metadata and displayed in equivalence comparisons.',
    tag: 'Moore->Mealy',
  },
  {
    id: 12,
    question: 'Does round-trip conversion (Mealy → Moore → Mealy) preserve exact output equivalence?',
    answer:
      'Yes. The converted Moore machine has dedicated initial state (q0, ⊥) with in-degree 0. Converting back to Mealy projects destination outputs from states (p, o), where o ∈ Γ, yielding an output-equivalent Mealy machine with preInputInitialOutput = ⊥.',
    tag: 'Testing',
  },
  {
    id: 13,
    question: 'What is the time complexity of the Mealy-to-Moore conversion algorithm?',
    answer:
      'O(|Q| × |Σ| + |Q\'| × |Σ|) where |Q\'| ≤ |Q| × |Γ| + 1. In typical finite state machines with small alphabets, this is linear with respect to the transition table size.',
    tag: 'Theory',
  },
  {
    id: 14,
    question: 'What is the time complexity of Moore-to-Mealy conversion?',
    answer:
      'O(|Q| × |Σ|) time and O(|Q| × |Σ|) space, since it performs a single pass over the transition matrix copying destination state outputs onto edges.',
    tag: 'Theory',
  },
  {
    id: 15,
    question: 'How does the simulator handle unreachable states?',
    answer:
      'The validator identifies unreachable states via BFS from q0 and emits WARN_UNREACHABLE_STATES. The Mealy-to-Moore converter defaults to reachable-only construction (reachableOnly: true) with a UI toggle to inspect full state splitting.',
    tag: 'Architecture',
  },
  {
    id: 16,
    question: 'What is a partial deterministic finite transducer?',
    answer:
      'A transducer where the transition function δ or output function λ is partial (undefined for some state-symbol pairs). In complete mode, missing transitions are errors; in partial mode, simulations halt cleanly upon encountering an undefined transition.',
    tag: 'Theory',
  },
  {
    id: 17,
    question: 'Why are atomic tokens (e.g. req, ack, IDLE) supported rather than single characters?',
    answer:
      'Real-world protocol state machines use meaningful symbolic state and signal names. Splitting strings into single characters corrupts multi-character tokens like "req" into "r", "e", "q".',
    tag: 'Architecture',
  },
  {
    id: 18,
    question: 'How does the simulator route self-loops in directed state diagrams?',
    answer:
      'CustomAutomataEdge calculates a cubic Bézier curve rising cleanly above the node (M x-12 y-24 C x-45 y-95, x+45 y-95, x+12 y-24) with label rendering above the apex so edges never overlap circular nodes.',
    tag: 'Architecture',
  },
  {
    id: 19,
    question: 'How are bidirectional opposing edges between states resolved in the visual graph?',
    answer:
      'Perpendicular quadratic Bézier offsets (+38px and -38px) are applied to the edge control points along the normal vector, curving opposing edges away from each other.',
    tag: 'Architecture',
  },
  {
    id: 20,
    question: 'Why is empirical bounded testing insufficient by itself to prove universal equivalence?',
    answer:
      'Testing across Σ^≤L verifies only a finite subset of the infinite string language Σ*. Universal equivalence requires the structural mathematical induction proof based on state bisimulation.',
    tag: 'Testing',
  },
  {
    id: 21,
    question: 'What safety safeguard prevents UI crashes during bounded exhaustive testing?',
    answer:
      'The string generator caps generation at 2,048 strings to prevent exponential memory exhaustion (e.g., when Σ has 5 symbols and L = 8).',
    tag: 'Testing',
  },
  {
    id: 22,
    question: 'Which software architecture pattern was implemented?',
    answer:
      'A 3-Layer Clean Architecture with strict separation of concerns: Layer 1 Pure Mathematical Core (src/core/), Layer 2 Reactive State Store (src/store/), and Layer 3 View & Graph Studio (src/components/).',
    tag: 'Architecture',
  },
  {
    id: 23,
    question: 'What testing frameworks and standards were used?',
    answer:
      'Vitest for automated unit, property, and regression testing across 60 tests covering VAL-01..09, MM-01..10, MoM-01..07, EX-01..04, and Playwright for headless browser screenshot capture and E2E verification.',
    tag: 'Testing',
  },
  {
    id: 24,
    question: 'How does the 5-stage university workflow map onto the application screens?',
    answer:
      '1. User Input (Machine Editor / Presets) → 2. Algorithm (Mealy→Moore / Moore→Mealy) → 3. Step-by-Step Visualization (Graph Studio / Debugger) → 4. Result (Formal 6-tuples / Transition Tables) → 5. Validation (String Simulator / Equivalence Suite).',
    tag: 'Architecture',
  },
  {
    id: 25,
    question: 'What are the individual member contribution roles in the 5-student team?',
    answer:
      'Student 1: Formal Automata Theory & State Splitting; Student 2: Core Transducer Engine & Validation; Student 3: Graph Studio & Custom SVG Edges; Student 4: String Simulator & Equivalence Suite; Student 5: Verification, Benchmarking & Technical Reports.',
    tag: 'Architecture',
  },
];

export const DocumentationHelpView: React.FC = () => {
  const [openVivaId, setOpenVivaId] = useState<number | null>(null);
  const [selectedTag, setSelectedTag] = useState<string>('All');

  const filteredViva = selectedTag === 'All'
    ? vivaItems
    : vivaItems.filter((item) => item.tag === selectedTag);

  return (
    <div className="px-8 py-7 max-w-6xl mx-auto space-y-6">
      {/* View Header */}
      <div>
        <h1 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-white">Theory notes</h1>
        <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
          Definitions, both conversion algorithms, why they are correct, and practice questions for the viva.
        </p>
      </div>

      {/* Theory & Invariants Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Mealy Machine Card */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Mealy Machine (Transition-Output Transducer)
            </h2>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
            <p>
              A <strong>Mealy Machine</strong> is defined by the formal 6-tuple <code className="font-mono font-bold">Me = (Q, Σ, Γ, δ, λ, q0)</code>:
            </p>
            <ul className="list-disc list-inside space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              <li><strong>Q</strong>: Finite set of states</li>
              <li><strong>Σ</strong>: Finite input alphabet</li>
              <li><strong>Γ</strong>: Finite output alphabet</li>
              <li><strong>δ: Q × Σ → Q</strong>: Next-state transition function</li>
              <li><strong>λ: Q × Σ → Γ</strong>: Transition output function</li>
              <li><strong>q0 ∈ Q</strong>: Designated initial state</li>
            </ul>
            <p className="pt-1">
              On input <code className="font-mono">w = a1...ak</code>, it emits <code className="font-mono">o1...ok</code> of length <strong>k</strong>. Output on <code className="font-mono">ε</code> is <code className="font-mono">[]</code> (length 0).
            </p>
          </div>
        </div>

        {/* Moore Machine Card */}
        <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <div className="flex items-center gap-2">
            <Network className="w-5 h-5 text-purple-600" />
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              Moore Machine (State-Output Transducer)
            </h2>
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 space-y-2 leading-relaxed">
            <p>
              A <strong>Moore Machine</strong> is defined by the formal 6-tuple <code className="font-mono font-bold">Mo = (Q, Σ, Γ, δ, λ, q0)</code>:
            </p>
            <ul className="list-disc list-inside space-y-1 font-mono text-[11px] text-slate-700 dark:text-slate-300">
              <li><strong>Q, Σ, Γ, δ, q0</strong>: Standard finite sets and transitions</li>
              <li><strong>λ: Q → Γ ∪ {'{⊥}'}</strong>: State-associated output function</li>
            </ul>
            <p className="pt-1">
              Emits <code className="font-mono">λ(q0)</code> at <code className="font-mono">t=0</code> before reading any input, followed by <code className="font-mono">k</code> outputs, totaling <strong>k + 1</strong> symbols.
            </p>
          </div>
        </div>
      </div>

      {/* Asymptotic Complexity Summary Table */}
      <div className="p-4 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          Asymptotic Time and Space Complexity Bounds
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 font-semibold text-slate-700 dark:text-slate-300">
                <th className="p-2.5">Operation / Algorithm</th>
                <th className="p-2.5">Time Complexity</th>
                <th className="p-2.5">Space Complexity</th>
                <th className="p-2.5">Dominant Factors</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
              <tr>
                <td className="p-2.5 font-bold">Mealy → Moore Conversion</td>
                <td className="p-2.5 text-indigo-600 font-bold">O(|Q|·|Σ| + |Q'|·|Σ|)</td>
                <td className="p-2.5">O(|Q|·|Γ|·|Σ|)</td>
                <td className="p-2.5 font-sans text-slate-500">State splitting (|Q'| ≤ |Q|·|Γ| + 1)</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold">Moore → Mealy Conversion</td>
                <td className="p-2.5 text-indigo-600 font-bold">O(|Q|·|Σ|)</td>
                <td className="p-2.5">O(|Q|·|Σ|)</td>
                <td className="p-2.5 font-sans text-slate-500">Destination projection pass</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold">String Simulation (|w| = k)</td>
                <td className="p-2.5 text-indigo-600 font-bold">O(k)</td>
                <td className="p-2.5">O(k)</td>
                <td className="p-2.5 font-sans text-slate-500">Step trace accumulation</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold">Bounded Exhaustive Check</td>
                <td className="p-2.5 text-indigo-600 font-bold">O(min(2048, |Σ|^L) · L)</td>
                <td className="p-2.5">O(min(2048, |Σ|^L) · L)</td>
                <td className="p-2.5 font-sans text-slate-500">BFS string generation with safety cap</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* 25 Faculty Viva Preparation Cards */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              25 High-Probability Faculty Viva Questions & Answers
            </h2>
            <p className="text-xs text-slate-500">
              Interactive rehearsal flashcards for Bennett University oral assessment and M2 demonstration.
            </p>
          </div>

          {/* Category Filter Pills */}
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
            {['All', 'Theory', 'Mealy->Moore', 'Moore->Mealy', 'Testing', 'Architecture'].map((tag) => (
              <button
                key={tag}
                onClick={() => setSelectedTag(tag)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition ${
                  selectedTag === tag
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-2">
          {filteredViva.map((viva) => {
            const isOpen = openVivaId === viva.id;
            return (
              <div
                key={viva.id}
                className="rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition"
              >
                <button
                  onClick={() => setOpenVivaId(isOpen ? null : viva.id)}
                  className="w-full p-4 text-left flex items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded-full bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 text-xs font-bold font-mono flex items-center justify-center flex-shrink-0">
                      Q{viva.id}
                    </span>
                    <span className="font-semibold text-xs text-slate-900 dark:text-white">
                      {viva.question}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                      {viva.tag}
                    </span>
                    {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                  </div>
                </button>

                {isOpen && (
                  <div className="p-4 pt-1 border-t border-slate-100 dark:border-slate-800/60 bg-slate-50/50 dark:bg-slate-800/20 text-xs leading-relaxed text-slate-700 dark:text-slate-300 font-sans">
                    <strong className="text-indigo-600 dark:text-indigo-400">Answer:</strong> {viva.answer}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
