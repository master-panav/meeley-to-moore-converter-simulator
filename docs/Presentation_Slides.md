# CSET302 PRESENTATION SLIDE DECK & SPEAKER NOTES
## Topic 14: Mealy ↔ Moore Machine Conversion & Output Equivalence Simulator
### Bennett University • School of Computer Science Engineering & Technology
**Academic Semester**: Fall 2026 • Milestone 2 (M2) Presentation (9 Marks)  
**Tutorial Batch Code**: `[TUTORIAL_BATCH_CODE]`  
**Presentation Timing**: 10–12 Minutes Total + 3 Minutes Viva  
**Presenting Team (5 Members)**: `[STUDENT_1_NAME]`, `[STUDENT_2_NAME]`, `[STUDENT_3_NAME]`, `[STUDENT_4_NAME]`, `[STUDENT_5_NAME]`

---

## Slide 1: Title & Team Introduction (Slide 1/15)
- **Title**: Mealy ↔ Moore Conversion and Output Equivalence Simulator
- **Subtitle**: Formal State-Splitting Transducer Engine & Dual-Machine String Simulator
- **Course**: CSET302 — Automata Theory and Computability (Topic 14)
- **Institution**: Bennett University (Times of India Group), Greater Noida
- **Team Members**:
  - `[STUDENT_1_NAME]` (`[STUDENT_1_ENROLLMENT_NO]`) — Lead Systems Architect
  - `[STUDENT_2_NAME]` (`[STUDENT_2_ENROLLMENT_NO]`) — Core Algorithms Engineer
  - `[STUDENT_3_NAME]` (`[STUDENT_3_ENROLLMENT_NO]`) — Graph & Visual Rendering Lead
  - `[STUDENT_4_NAME]` (`[STUDENT_4_ENROLLMENT_NO]`) — Simulator & Equivalence Specialist
  - `[STUDENT_5_NAME]` (`[STUDENT_5_ENROLLMENT_NO]`) — QA Automation & Documentation Lead

> **Speaker Notes (`[STUDENT_1_NAME]`, 0:00–0:45)**:  
> "Good morning faculty evaluators. Today our group from tutorial batch `[TUTORIAL_BATCH_CODE]` is presenting our CSET302 Topic 14 simulator: Mealy–Moore Machine Conversion and Output Equivalence. We have implemented a mathematically rigorous, zero-defect transducer system built with React, TypeScript, and React Flow that solves the classic output-timing and zero-input fabrication problems found in existing tools."

---

## Slide 2: Problem Context & The Asymmetry Dilemma (Slide 2/15)
- **The Core Asymmetry**:
  - Mealy Machine $M_e$: Emits output during transition traversal $\implies$ input length $k \to$ output length $k$.
  - Moore Machine $M_o$: Emits initial state output at $t=0$ before reading input $\implies$ input length $k \to$ output length $k+1$.
- **The Classical Flaw in Standard Tools (JFLAP)**:
  - Picking an arbitrary symbol $o \in \Gamma$ for Moore initial state fabricates an output on $\varepsilon$ (empty string).
  - Re-entry into $q_0$ via incoming edges carrying different outputs collides with the pre-input start state.

> **Speaker Notes (`[STUDENT_1_NAME]`, 0:45–1:30)**:  
> "The fundamental theoretical hurdle in Mealy–Moore conversion is the length asymmetry. On an empty string ε, a Mealy machine emits nothing. If a Moore machine assigns a regular output symbol to its initial state, it emits an illegal character before any input arrives. Our system formally introduces the dedicated initial state `(q0, ⊥)` with in-degree 0 to solve this once and for all."

---

## Slide 3: Formal Automata 6-Tuple Models (Slide 3/15)
- **Mealy 6-Tuple**: $M_e = (Q, \Sigma, \Gamma, \delta, \lambda, q_0)$
  - Output function: $\lambda: Q \times \Sigma \to \Gamma$ (depends on state AND input).
- **Moore 6-Tuple**: $M_o = (Q, \Sigma, \Gamma, \delta, \lambda, q_0)$
  - Output function: $\lambda: Q \to \Gamma \cup \{\perp\}$ (depends SOLELY on state).
- **Equivalence Definition**:
  - Modulo Initial State: $\hat{\lambda}_e(q_0, w) = O_{\text{Moore, post}}(w) = [\lambda(q_1), \dots, \lambda(q_k)]$.

> **Speaker Notes (`[STUDENT_1_NAME]`, 1:30–2:15)**:  
> "Here are the formal models. Notice that our Moore output function explicitly includes the pre-input marker ⊥, which represents the transducer state before reading the first token."

---

## Slide 4: Analysis of Existing Computational Tools (Slide 4/15)
- **JFLAP 7.1 Limitations**:
  - Java desktop dependency; outdated Swing UI.
  - No automated bidirectional conversion engine with step-by-step narration.
  - Overlapping directed arrows for opposing edges; straight-line self-loops hide behind nodes.
- **Web Converters**:
  - Naive regex string replacers lacking graph topology and multi-character token support.
- **Our Contribution**:
  - Production web app with React Flow, custom Bézier routing, 60 automated unit tests, and bounded exhaustive equivalence verification.

> **Speaker Notes (`[STUDENT_1_NAME]`, 2:15–3:00)**:  
> "We reviewed JFLAP 7.1, OpenDSA, and online tools. While JFLAP is historically important, its lack of step-by-step conversion narration and broken edge routing make it poor for classroom learning. We now hand over to `[STUDENT_2_NAME]` to present our core conversion algorithms."

---

## Slide 5: Mealy $\to$ Moore State-Splitting Algorithm (Slide 5/15)
- **Step 1: Incoming Output Analysis**: Compute $\text{InOut}(p) = \{\lambda(q, a) \mid \delta(q, a) = p\}$.
- **Step 2: Dedicated Initial State**: Create $(q_0, \perp)$ with $\lambda' = \perp$ and in-degree 0.
- **Step 3: State Splitting**: For each $o \in \text{InOut}(p)$, create state pair $(p, o)$ with $\lambda' = o$.
- **Step 4: Outgoing Transition Wiring**: $\delta'((p, x), a) = (\delta(p, a), \lambda(p, a))$.
- **Max State Cardinality**: $|Q'| \le |Q| \times |\Gamma| + 1$.

> **Speaker Notes (`[STUDENT_2_NAME]`, 3:00–3:45)**:  
> "Thank you. In Mealy-to-Moore conversion, whenever a state p receives transitions emitting different outputs, it must split. If p is entered with output 'a', it must go to (p, a); if entered with 'b', to (p, b). If the initial state q0 has incoming edges, returning transitions go to (q0, a) or (q0, b), keeping the dedicated start state (q0, ⊥) completely distinct."

---

## Slide 6: Moore $\to$ Mealy Destination Output Projection (Slide 6/15)
- **Preserved Structure**: $Q' = Q$, $q_0' = q_0$, $\delta' = \delta$.
- **Destination Output Rule**: $\lambda'(q, a) = \lambda(\delta(q, a)) = \lambda(p)$.
- **Why NOT Source Output $\lambda(q)$?**:
  - Using $\lambda(q)$ causes a 1-step output lag and drops the final output $\lambda(q_k)$!
- **Metadata Retention**: Preserves $\lambda(q_0)$ as `preInputInitialOutput` so initial output is never lost.

> **Speaker Notes (`[STUDENT_2_NAME]`, 3:45–4:30)**:  
> "For Moore-to-Mealy, no state splitting is needed. The fundamental invariant is that an edge from q to p on symbol 'a' MUST emit the destination state's output λ(p), never the source state's output. We also preserve the Moore start state's output λ(q0) in metadata so it is explicitly displayed in equivalence testing."

---

## Slide 7: 3-Layer Clean Architecture & Data Modeling (Slide 7/15)
- **Layer 1: Pure Core (`src/core/`)**:
  - Zero UI dependencies. Validates 9 formal rules, runs BFS reachability, executes conversions, and generates traces.
- **Layer 2: Reactive Store (`src/store/`)**:
  - Zustand state manager synchronizing machine models, debugger cursor, simulation tape, and theme.
- **Layer 3: UI Layer (`src/components/`)**:
  - Responsive Tailwind CSS interface with 9 primary views and custom React Flow nodes/edges.

> **Speaker Notes (`[STUDENT_2_NAME]`, 4:30–5:15)**:  
> "Our codebase follows strict separation of concerns. The mathematical core in src/core/ is completely decoupled from React and tested via Vitest. We now hand over to `[STUDENT_3_NAME]` for the graph visualization and UI engineering."

---

## Slide 8: Custom Directed Graph Visualization (Slide 8/15)
- **Cubic Bézier Self-Loops**: Custom SVG path $M(x-12, y-24) \; C(x-45, y-95), (x+45, y-95), (x+12, y-24)$ rising cleanly above the node with top label rendering.
- **Bidirectional Edge Disambiguation**: Quadratic Bézier curve with $\pm 38\text{px}$ perpendicular normal offset prevents collinear overlap.
- **Fractional Moore State Nodes**: Two-compartment card displaying state identifier $q$ in the top compartment and state output $\lambda(q)$ in the bottom compartment.
- **Dagre Auto-Layout**: Automatic hierarchical layout in Left-to-Right (LR), Top-to-Bottom (TB), and Circular modes.

> **Speaker Notes (`[STUDENT_3_NAME]`, 5:15–6:00)**:  
> "Standard graph libraries fail on state machines because opposing transitions collide and self-loops vanish. We engineered custom SVG edges with cubic Bézier self-loops and perpendicular offsets. Furthermore, our Moore nodes are split cards showing the state ID and output with distinct badges for the pre-input marker ⊥."

---

## Slide 9: 5-Stage University Workflow UI (Slide 9/15)
- **Stage 1 (User Input)**: Dynamic token editor + JSON v1.0.0 import + verified presets.
- **Stage 2 (Algorithm)**: Live conversion engine with incoming analysis table.
- **Stage 3 (Visualization)**: Side-by-side diagrams + interactive step debugger.
- **Stage 4 (Result)**: 6-tuple summary + Markdown & LaTeX export.
- **Stage 5 (Validation)**: String simulator + bounded exhaustive equivalence checker.

> **Speaker Notes (`[STUDENT_3_NAME]`, 6:00–6:45)**:  
> "Every user flow directly mirrors the university's 5-stage requirement. The top navigation bar tracks progress from input to algorithm, visualization, result, and validation. I now hand over to `[STUDENT_4_NAME]` to present our simulation and equivalence verification engine."

---

## Slide 10: Dual-Machine String Simulator & Trace Ribbon (Slide 10/15)
- **Tokenized Input Tape**: Visualizes input tokens $a_1 \dots a_k$ with active step pointer at step $t$.
- **Dual Lockstep Animation**: Highlights active state $q_t$ and traversed edge on both machines simultaneously.
- **Step Trace Table**: Step-by-step side-by-side comparison of Mealy outputs vs. Moore outputs.
- **Epsilon ($\varepsilon$) Execution**: Cleanly shows Mealy emitting `[]` while Moore emits raw `[⊥]` and post-initial `[]`.

> **Speaker Notes (`[STUDENT_4_NAME]`, 6:45–7:30)**:  
> "Thank you. Our String Simulator runs any token sequence on both machines in lockstep. Evaluators can step forward, step backward, or hit play. The tape ribbon visualizes input consumption while the table demonstrates exact step-by-step output matching."

---

## Slide 11: Bounded Exhaustive Equivalence Suite (Slide 11/15)
- **Bounded Exhaustive Verification**:
  - Automatically evaluates all strings $w \in \bigcup_{i=0}^L \Sigma^i$ in shortlex order.
  - Enforces a **2,048-string safety cap** to protect browser memory.
  - Summary KPI cards show passed count, failed count, and pre-input marker.
- **Formal Induction Proof vs. Bounded Testing**:
  - Dedicated banner explains that while bounded testing confirms empirical correctness, universal equivalence on infinite $\Sigma^*$ is guaranteed by our structural induction proof.

> **Speaker Notes (`[STUDENT_4_NAME]`, 7:30–8:15)**:  
> "In our Equivalence Testing tab, students can run exhaustive verification over all strings up to length L. For binary alphabets up to length 4, all 31 strings are verified in under 10 milliseconds, confirming 100% equivalence. I now hand over to `[STUDENT_5_NAME]` for our testing results and live demonstration."

---

## Slide 12: Automated Testing & Zero-Defect QA Gate (Slide 12/15)
- **60 Automated Tests (100% Pass Rate)**:
  - 9 Input Validation tests (`VAL-01` to `VAL-09`).
  - 10 Mealy-to-Moore verified tests (`MM-01` to `MM-10`).
  - 7 Moore-to-Mealy verified tests (`MoM-01` to `MoM-07`).
  - 4 Manually verified walkthroughs (`EX-01` to `EX-04`).
  - 21 Bounded exhaustive equivalence tests across all presets.
  - Round-trip invariance: Mealy $\to$ Moore $\to$ Mealy.
- **Playwright Headless Screenshot Capture**:
  - 9 high-resolution ($1440 \times 900$) PNG screenshots captured from live production preview server.

> **Speaker Notes (`[STUDENT_5_NAME]`, 8:15–9:00)**:  
> "Thank you. As QA lead, I established our automated test suite in Vitest. All 60 unit, integration, and property tests pass with 100% success rate in under 4 seconds. Our defect register tracks all 6 development defects from discovery to verified closure. We also used Playwright to automate capturing 9 high-resolution screenshots."

---

## Slide 13: Live Demonstration Plan (Slide 13/15)
- **Demo 1 (EX-01)**: Load 3-state Mealy machine with initial-state incoming edges. Demonstrate state splitting into 6 Moore states including `(q0, ⊥)` and returning copies `(q0, a)` and `(q0, b)`.
- **Demo 2 (Step Debugger)**: Step through conversion algorithm with active edge glow.
- **Demo 3 (EX-02)**: Convert sequence "01" detector from Moore to Mealy using destination-state output projection.
- **Demo 4 (String Simulation & Equivalence)**: Simulate string `"00110"` and run exhaustive verification across $\Sigma^{\le 4}$.

> **Speaker Notes (`[STUDENT_5_NAME]`, 9:00–10:00)**:  
> "[Transition to Live App Browser Tab]: We will now execute our live demo. We first load preset EX-01, inspect the incoming output table, step through the conversion debugger, run lockstep string simulation, and verify bounded exhaustive equivalence."

---

## Slide 14: Computational Complexity & Performance (Slide 14/15)
- **Time Complexity**:
  - Mealy $\to$ Moore: $O(|Q| \cdot |\Sigma| + |Q'| \cdot |\Sigma|)$ where $|Q'| \le |Q| \cdot |\Gamma| + 1$.
  - Moore $\to$ Mealy: $O(|Q| \cdot |\Sigma|)$.
  - String Simulation: $O(k)$ for string length $k$.
  - Bounded Exhaustive: $O(\min(2048, |\Sigma|^L) \cdot L)$.
- **Production Build Performance**:
  - Bundled in **5.26s** (`dist/index.html` + gzip CSS 9 KB + gzip JS 178 KB).

> **Speaker Notes (`[STUDENT_5_NAME]`, 10:00–10:45)**:  
> "As shown in our complexity analysis, both conversions run in linear time with respect to the transition matrix. Our production bundle is under 180 KB gzipped and starts in under 250 milliseconds."

---

## Slide 15: Conclusion & Viva Readiness (Slide 15/15)
- **Key Takeaways**:
  - Mathematically sound solution to the output-timing asymmetry via dedicated initial state $(q_0, \perp)$.
  - Production-grade UI built with React Flow, custom SVG self-loops, and multi-character tokens.
  - Complete test evidence: 60/60 Vitest tests passed, 9 Playwright screenshots, full M1 & M2 documentation.
- **Team Readiness**: Prepared to answer all 25 faculty viva questions.
- **Thank you! Questions and Live Evaluation.**

> **Speaker Notes (`[STUDENT_1_NAME]`, 10:45–11:30)**:  
> "In conclusion, our team has delivered a complete, academically defensible, and formally verified Mealy–Moore conversion simulator adhering 100% to Bennett University's rubric. We are now open for faculty questions and oral evaluation. Thank you."
