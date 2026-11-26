# FACULTY VIVA PREPARATION & LIVE DEMONSTRATION GUIDE
## CSET302 Automata Theory & Computability — Topic 14: Mealy ↔ Moore Simulator
### Bennett University • School of Computer Science Engineering & Technology
**Academic Semester**: Fall 2026 • Milestone 2 (M2) Live Evaluation Window (23–27 November 2026)  
**Tutorial Batch Code**: `[TUTORIAL_BATCH_CODE]`  
**Target Audience**: 5-Student Project Team preparing for oral defense and live demonstration

---

## Part 1: Five-Minute Live Demonstration Script (Click-by-Click)

This demonstration script is choreographed to run in **under 5 minutes** during the live laboratory examination.

### Phase 1: Orientation & Landing (0:00 – 1:00)
1. **Open the Simulator**: Launch the local preview server (`npm.cmd run preview -- --port 4173`) and open `http://localhost:4173/` in Google Chrome or Edge.
2. **Show the Dashboard**:
   - Highlight the course badge: *"Bennett University • CSET302 Automata Theory & Computability • Topic 14"*.
   - Point out the University 5-Stage Workflow Progress indicator in the header:
     `1. Input → 2. Algorithm → 3. Step-by-Step / Graph → 4. Result → 5. Validation`.
   - Point out the Active Machine Snapshot card showing $|Q|$, $|\Sigma|$, $|\Gamma|$, and completeness status.

### Phase 2: Mealy $\to$ Moore State Splitting & Debugger (1:00 – 2:30)
1. **Load Walkthrough Demo `EX-01`**: Click `Load EX-01: Multi-State Splitting (Mealy → Moore)` from the hero banner or preset dropdown.
2. **Explain Panel A (Incoming Output Analysis)**:
   - Point to state $q_0$: *"Faculty evaluators, notice that state $q_0$ has incoming transitions emitting outputs 'a' and 'b'. Naive textbook converters pick an arbitrary output or reuse an incoming output on $q_0$, which falsifies output on $\varepsilon$ (empty input)."*
   - Show the split badge: *"Our simulator creates a dedicated initial state $(q_0, \perp)$ with in-degree 0, and creates separate returning states $(q_0, a)$ and $(q_0, b)$."*
3. **Show Panel B (State Correspondence Table)**:
   - Point out the 6 generated Moore states: `(q0, ⊥)`, `(q1, a)`, `(q2, b)`, `(q1, b)`, `(q0, a)`, `(q0, b)`.
4. **Demonstrate Step Debugger**:
   - Click `Play` on the Step Debugger Bar or click `Next Step` 3 times.
   - Point out how the active states and traversed edges glow on side-by-side directed state diagrams in lockstep.
   - Point out the custom cubic Bézier self-loops and bidirectional curved offsets.

### Phase 3: Moore $\to$ Mealy Destination Output Projection (2:30 – 3:30)
1. **Load Walkthrough Demo `EX-02`**: Select `EX-02: Sequence 01 Detector` from the preset selector.
2. **Explain the Callout Banner**:
   - Show: `Pre-Input Initial State Output Preserved: λ(s0) = "0"`.
   - Explain: *"In Moore machines, $\lambda(s_0)$ is emitted at $t=0$ before any input symbol is read. Because a Mealy machine emits symbols only when edge transitions are traversed, this symbol cannot be placed on an edge. Our converter captures it in metadata."*
3. **Show Destination Output Projection Table**:
   - Point out that every Mealy edge $(q, a) \to p$ has output $\lambda(p)$ (the destination state's output), while the source output $\lambda(q)$ is crossed out and ignored.

### Phase 4: String Simulation & Equivalence Suite (3:30 – 4:45)
1. **Open String Simulator**: Click `String Simulator` in the sidebar.
   - Click `ε (Empty)` button:
     - Show that Mealy emits `[]` (length 0).
     - Show that Moore emits raw `[0]` and normalized post-initial `[]` (length 0).
     - Point out: *"Zero-input output equivalence is preserved!"*
   - Enter input `"0 0 1 1 0"` and click `Play`:
     - Watch the tape ribbon animate.
     - Show the Step Trace table where Mealy output `[a, b, a, b, a]` matches Moore post-initial output `[a, b, a, b, a]` symbol for symbol.
2. **Open Equivalence Testing**: Click `Equivalence Testing` in the sidebar.
   - Set max length bound to $L = 4$ and click `Run Verification`.
   - Show the KPI cards: Total strings tested = 31, Passed = 31 (100% equivalent), Failed = 0.
   - Point out the Formal Induction Proof banner explaining bisimulation invariance.

### Phase 5: Transition Tables & Academic Export (4:45 – 5:00)
1. Click `Transition Tables` in the sidebar.
2. Show formal 6-tuple notation and side-by-side transition matrices.
3. Click `Copy LaTeX Tables` and show that LaTeX code is copied to clipboard for report generation.
4. Conclude: *"This concludes our live demonstration. We are ready for your viva questions."*

---

## Part 2: 25 High-Probability Faculty Viva Q&A

### Category 1: Formal Automata Theory
**Q1: What is the formal difference between a Mealy machine and a Moore machine?**  
*Answer*: Both are deterministic finite transducers defined as 6-tuples $(Q, \Sigma, \Gamma, \delta, \lambda, q_0)$. In a Mealy machine, the output function $\lambda: Q \times \Sigma \to \Gamma$ maps state-symbol pairs to outputs (emitted along edge transitions). In a Moore machine, the output function $\lambda: Q \to \Gamma$ maps states directly to outputs (emitted upon entering or residing in a state).

**Q2: Why do Mealy and Moore output sequences differ in length by 1?**  
*Answer*: A Mealy machine produces outputs only when transitions are traversed, emitting $k$ symbols for an input of length $k$. A Moore machine emits the output of its initial state $q_0$ at time $t = 0$ before reading any input, followed by $k$ outputs for the $k$ traversed states, resulting in $k + 1$ output symbols.

**Q3: What is the formal definition of Output Equivalence Modulo Initial State?**  
*Answer*: Mealy machine $M_e$ and Moore machine $M_o$ are output-equivalent if for every string $w \in \Sigma^*$, $\hat{\lambda}_e(q_0, w) = O_{\text{Moore, post}}(w)$, where $O_{\text{Moore, post}}(w)$ is obtained by discarding the single pre-input initial state output $\lambda(q_0)$ from the raw Moore output sequence.

**Q4: What is the output of both machines on empty input $\varepsilon$?**  
*Answer*: On $\varepsilon$ ($k = 0$), a Mealy machine emits an empty sequence $[]$ (length 0). The converted Moore machine emits raw output $[\perp]$, which upon discarding the pre-input marker $\perp$ yields $O_{\text{Moore, post}}(\varepsilon) = []$ (length 0), satisfying exact equivalence.

**Q5: What is a partial deterministic transducer?**  
*Answer*: A transducer where the transition function $\delta$ or output function $\lambda$ is undefined for certain $(q, a)$ pairs. When an undefined transition is encountered, the machine halts immediately and emits no further output.

---

### Category 2: Mealy-to-Moore Conversion & State Splitting
**Q6: What is the mathematical necessity of the dedicated initial state $(q_0, \perp)$?**  
*Answer*: If an arbitrary output $o \in \Gamma$ is assigned to $q_0$, the Moore machine falsely claims symbol $o$ was emitted on zero input $\varepsilon$. Moreover, if transitions return to $q_0$ emitting various outputs, entering $q_0$ after consuming symbols must emit those transition outputs, whereas at $t = 0$ no transition occurred. Creating $(q_0, \perp)$ with in-degree 0 completely eliminates both bugs.

**Q7: How do you calculate how many Moore states an original Mealy state $p$ splits into?**  
*Answer*: Compute the incoming output set $\text{InOut}(p) = \{\lambda(q, a) \mid \delta(q, a) = p\}$. State $p$ splits into $|\text{InOut}(p)|$ states $(p, o)$ for each distinct $o \in \text{InOut}(p)$. If $p = q_0$, it additionally has the dedicated initial state $(q_0, \perp)$, totaling $|\text{InOut}(q_0)| + 1$ states.

**Q8: What is the upper bound on the number of states in a converted Moore machine?**  
*Answer*: At most $|Q| \times |\Gamma| + 1$ states. Each original state can be paired with at most $|\Gamma|$ distinct output symbols, plus the dedicated pre-input initial state $(q_0, \perp)$.

**Q9: How are the outgoing transitions of a split state $(p, o)$ defined?**  
*Answer*: Every split state $(p, o)$ faithfully inherits the outgoing transitions of the underlying Mealy state $p$: for every input symbol $a \in \Sigma$, $\delta'((p, o), a) = (\delta(p, a), \lambda(p, a))$.

**Q10: What is the role of the `reachableOnly` option?**  
*Answer*: Defaulting to `reachableOnly: true` runs a BFS from $(q_0, \perp)$ and instantiates only states and transitions that can be reached from the start state, pruning unreachable states. Toggling it off instantiates all theoretical split state pairs for inspection.

---

### Category 3: Moore-to-Mealy Conversion & Output Projection
**Q11: Why does Moore-to-Mealy conversion preserve the exact state set $Q' = Q$?**  
*Answer*: Because each destination state $p$ in a Moore machine already has a single unambiguous state output $\lambda(p)$. Every transition entering $p$ can directly assign $\lambda(p)$ as its Mealy output, requiring no state duplication.

**Q12: Why is the rule $\lambda'(q, a) = \lambda(\delta(q, a))$ called the Destination Output Rule?**  
*Answer*: Because the output placed on the Mealy edge must reflect the output of the state being *entered* ($\delta(q, a)$), which matches when a Moore machine consumes symbol $a$ and enters that state.

**Q13: What happens if you incorrectly use the source state output $\lambda(q)$ instead?**  
*Answer*: Using $\lambda(q)$ shifts the entire output sequence backward by one time step: it emits the output of the state before consuming the symbol and completely drops the output of the final destination state $\lambda(q_k)$.

**Q14: How is the initial state output $\lambda(q_0)$ preserved in Moore-to-Mealy conversion?**  
*Answer*: It cannot be placed on any Mealy edge because Mealy edges require input consumption. The converter captures it in `preInputInitialOutput` metadata and displays it in equivalence cards so students understand that at $t = 0$, the Moore machine emitted $\lambda(q_0)$.

**Q15: What happens when you do a round-trip conversion: Mealy $\to$ Moore $\to$ Mealy?**  
*Answer*: In the converted Moore machine, dedicated initial state $(q_0, \perp)$ has in-degree 0 (no transitions enter it). When converting back to Mealy, every transition targets states $(p, o)$ with $o \in \Gamma$. Thus, the round-trip Mealy machine has edge outputs strictly in $\Gamma$ and is 100% output-equivalent to the original Mealy machine.

---

### Category 4: Testing, Verification & Correctness Proofs
**Q16: How do you prove universal output equivalence for all strings $w \in \Sigma^*$?**  
*Answer*: By mathematical induction on string length $k = |w|$ using structural bisimulation. The state projection invariant $\pi_1((q, x)) = q$ guarantees that state transitions in the Moore machine match state transitions in the Mealy machine, and by construction $\lambda'((p, o)) = o = \lambda(q, a)$, ensuring output equality at every step $i \in \{1, \dots, k\}$.

**Q17: What is the difference between inductive proof and bounded exhaustive testing?**  
*Answer*: Inductive proof guarantees mathematical equivalence across the infinite set of all strings $\Sigma^*$. Bounded exhaustive testing empirically verifies that the implemented TypeScript code executes correctly without bugs for all strings up to length $L$ in the client browser.

**Q18: What safety limit is enforced during bounded exhaustive testing and why?**  
*Answer*: A cap of 2,048 strings is enforced. Because the number of strings grows exponentially as $\sum_{i=0}^L |\Sigma|^i$, testing $L = 8$ with $|\Sigma| = 5$ would generate 488,281 strings, crashing the browser tab with an out-of-memory error.

**Q19: How many automated unit tests did your team implement?**  
*Answer*: 60 automated unit, integration, and property tests in Vitest across 6 test suites, achieving a 100% pass rate in 3.95 seconds.

**Q20: What test vectors are included in the verification suite?**  
*Answer*: 10 Mealy-to-Moore fixtures (`MM-01` to `MM-10`), 7 Moore-to-Mealy fixtures (`MoM-01` to `MoM-07`), 9 Input Validation test cases (`VAL-01` to `VAL-09`), and 4 comprehensive walkthrough examples (`EX-01` to `EX-04`).

---

### Category 5: Architecture & Implementation Details
**Q21: Describe the software architecture implemented in your codebase.**  
*Answer*: A 3-Layer Clean Architecture: Layer 1 is the Pure Mathematical Core (`src/core/`) containing framework-independent algorithms and models; Layer 2 is the Reactive State Store (`src/store/`) managed via Zustand; Layer 3 is the Interactive View Layer (`src/components/`) built with React and Tailwind CSS.

**Q22: How did you implement custom directed graph self-loops in React Flow?**  
*Answer*: In `CustomAutomataEdge.tsx`, when `source === target`, we calculate a cubic Bézier SVG path rising 95 pixels above the state node: `M (x-12, y-24) C (x-45, y-95), (x+45, y-95), (x+12, y-24)`, and render the edge label badge at $(x, y - 82)$ using `<EdgeLabelRenderer>`.

**Q23: How do you prevent overlapping arrows for bidirectional transitions?**  
*Answer*: By computing the normal vector perpendicular to the edge vector and offsetting the quadratic Bézier control point by $+38\text{px}$ for the forward edge and $-38\text{px}$ for the reverse edge.

**Q24: Why is atomic multi-character token support important?**  
*Answer*: Because real-world protocol transducers use symbolic identifiers like `req`, `ack`, `IDLE`, and `WAIT`. Restricting transducers to single characters or using naive `string.split('')` breaks symbolic inputs.

**Q25: What open-source licensing constraints were followed?**  
*Answer*: We strictly utilized 100% permissive licenses (MIT, Apache-2.0, BSD-3-Clause, ISC), ensuring no GPL, AGPL, or restrictive dependencies entered the project codebase.
