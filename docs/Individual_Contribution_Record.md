# INDIVIDUAL CONTRIBUTION RECORD & TEAMWORK MATRIX
## CSET302 Automata Theory & Computability — Topic 14: Mealy ↔ Moore Simulator
### Bennett University • School of Computer Science Engineering & Technology
**Academic Semester**: Fall 2026 (November 2026)  
**Tutorial Batch Code**: `[TUTORIAL_BATCH_CODE]`  
**Project Topic**: Topic 14: Mealy ↔ Moore Conversion  
**Team Composition**: Exactly 5 Students from the Same Tutorial Batch  

---

## 1. Team Roster & Module Ownership Matrix

| Member | Student Name | Enrollment No. | Assigned Engineering Role | Core Module Ownership & Academic Deliverable Responsibility |
| :---: | :--- | :--- | :--- | :--- |
| **1** | `[STUDENT_1_NAME]` | `[STUDENT_1_ENROLLMENT_NO]` | **Lead Systems Architect & Formal Theory Specialist** | • Problem Definition & Mathematical 6-Tuple Formalization (`M_e`, `M_o`)<br>• Formal State-Splitting Theory & Dedicated Initial State `(q0, ⊥)` Proofs<br>• Asymptotic Time & Space Complexity Derivations<br>• Primary Author: Chapter 1, 2, 6 of Technical Report |
| **2** | `[STUDENT_2_NAME]` | `[STUDENT_2_ENROLLMENT_NO]` | **Core Algorithms & Data Modeling Engineer** | • Implementation of `src/core/mealyToMoore.ts` (BFS reachability, state splitting)<br>• Implementation of `src/core/mooreToMealy.ts` (Destination output projection)<br>• Implementation of `src/core/validator.ts` (9-rule deterministic validator)<br>• Multi-Character Atomic Tokenizer (`src/core/tokenizer.ts`) |
| **3** | `[STUDENT_3_NAME]` | `[STUDENT_3_ENROLLMENT_NO]` | **Interactive Graph & UI Visualization Specialist** | • React Flow (`@xyflow/react`) Integration & Custom Automata Canvas<br>• Custom SVG Cubic Bézier Self-Loops & Bidirectional Offset Curves (`CustomAutomataEdge.tsx`)<br>• Fractional Moore State Nodes (`MooreStateNode.tsx`) & Mealy Nodes (`MealyStateNode.tsx`)<br>• Dagre Hierarchical & Circular Layout Engine (`graphLayout.ts`) |
| **4** | `[STUDENT_4_NAME]` | `[STUDENT_4_ENROLLMENT_NO]` | **Transducer Simulation & Equivalence Verification Engineer** | • Dual-Machine Lockstep String Simulator (`src/core/simulator.ts`, `StringSimulatorView.tsx`)<br>• Output Normalization Modulo Pre-Input Initial State Engine<br>• Bounded Exhaustive Equivalence Checker with 2,048-String Safety Cap (`src/core/equivalence.ts`)<br>• Zod JSON Schema Import/Export & LaTeX/Markdown Serializer (`src/core/serializer.ts`) |
| **5** | `[STUDENT_5_NAME]` | `[STUDENT_5_ENROLLMENT_NO]` | **QA Automation Lead, Benchmarking & Technical Author** | • 60-Test Vitest Automated Unit & Property Test Suite (`tests/unit/`)<br>• Playwright Headless Browser Screenshot Automation (`scripts/capture_screenshots.mjs`)<br>• Defect Management Register & QA Log (`Defect_Register_and_QA_Log.md`)<br>• User & Build Manual, Presentation Slide Deck & Viva Examination Guide |

---

## 2. Weekly Collaboration & Milestone Timeline Log

| Week | Date Range | Focus Area & Collaborative Milestone | Team Contribution Summary |
| :---: | :---: | :--- | :--- |
| **Week 5** | 14–18 Sep 2026 | Topic Finalization & Group Formation | Approved Topic 14 (Mealy ↔ Moore Conversion) with tutorial faculty. Formed 5-member project team from tutorial batch `[TUTORIAL_BATCH_CODE]`. |
| **Week 7–10** | 28 Sep – 23 Oct 2026 | Theoretical Research & Tool Analysis | Evaluated JFLAP 7.1, OpenDSA, and online converters. Derived the mathematical necessity of the dedicated pre-input initial state $(q_0, \perp)$ to eliminate zero-input output fabrication on $\varepsilon$. |
| **Week 12** | 2–6 Nov 2026 | Milestone 1 (M1) Design & Review Window (5 Marks) | Prepared theoretical specification, existing-tool comparative matrix, 3-layer Clean Architecture design, UML flowcharts, and manually solved walkthrough example (`EX-01`). |
| **Week 13** | 9–13 Nov 2026 | Core Transducer Implementation & Testing | Implemented pure mathematical core in TypeScript (`src/core/`). Authored 60 automated unit tests covering all 10 Mealy-to-Moore, 7 Moore-to-Mealy, and 9 validation test cases. |
| **Week 14** | 16–20 Nov 2026 | UI Integration, Playwright E2E & Documentation | Integrated React Flow custom nodes/edges and step debugger. Automated high-resolution screenshot capture. Compiled M2 Technical Report, Viva Guide, and presentation slides. |
| **Week 15** | 23–27 Nov 2026 | Milestone 2 (M2) Live Evaluation Window (9 Marks) | Prepared for live interactive demonstration before tutorial faculty, code inspection, and 25-question oral viva examination. |

---

## 3. Team Sign-off & Academic Honesty Declaration

We hereby certify that:
1. All five team members contributed meaningfully and substantially to the architectural design, algorithmic implementation, mathematical verification, testing, and documentation of this simulator.
2. The software source code, formal proofs, automated test suites, and academic reports are the original intellectual work of this project team, utilizing strictly permissive open-source libraries (MIT, Apache-2.0).
3. The project accurately adheres to all CSET302 academic standards and rubrics prescribed by Bennett University.

| Member # | Name (Placeholder) | Enrollment No. | Signature | Date |
| :---: | :--- | :--- | :---: | :---: |
| 1 | `[STUDENT_1_NAME]` | `[STUDENT_1_ENROLLMENT_NO]` | ____________________ | ___ / 11 / 2026 |
| 2 | `[STUDENT_2_NAME]` | `[STUDENT_2_ENROLLMENT_NO]` | ____________________ | ___ / 11 / 2026 |
| 3 | `[STUDENT_3_NAME]` | `[STUDENT_3_ENROLLMENT_NO]` | ____________________ | ___ / 11 / 2026 |
| 4 | `[STUDENT_4_NAME]` | `[STUDENT_4_ENROLLMENT_NO]` | ____________________ | ___ / 11 / 2026 |
| 5 | `[STUDENT_5_NAME]` | `[STUDENT_5_ENROLLMENT_NO]` | ____________________ | ___ / 11 / 2026 |
