# USER AND BUILD MANUAL
## CSET302 Automata Theory & Computability — Topic 14: Mealy ↔ Moore Simulator
### Bennett University • School of Computer Science Engineering & Technology

---

## 1. System Requirements & Prerequisites

The simulator is built with cross-platform web technologies and runs locally in any modern web browser.

- **Operating System**: Windows 10/11, macOS 12+, or Linux Ubuntu 20.04+ (Windows PowerShell tested).
- **Node.js**: Node.js `v18.0.0` or higher (`v24.14.1` verified on build machine).
- **Package Manager**: npm `v9.0.0` or higher (`v11.11.0` verified).
- **Web Browser**: Google Chrome, Microsoft Edge, Firefox, or Safari (Chromium recommended).
- **Optional**: Python 3.10+ (for running archive verification scripts).

---

## 2. Quick-Start Guide (Windows PowerShell)

Open Windows PowerShell, navigate to the project directory, and execute:

```powershell
# 1. Navigate to the simulator workspace
Set-Location -Path ".\cset302-mealy-moore-simulator"

# 2. Install dependencies (strictly MIT/Apache-2.0 permissive packages)
npm.cmd install

# 3. Run automated test suite (60 unit tests, 100% pass)
npm.cmd run test:run

# 4. Compile production build
npm.cmd run build

# 5. Launch local development server (with Hot Module Replacement)
npm.cmd run dev
```

The terminal will display the local server address:
```
  VITE v6.1.0  ready in 250 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```
Open **http://localhost:5173/** in your web browser.

---

## 3. Production Preview & Screenshot Capture

To test the optimized production build and capture automated screenshots:

```powershell
# Run production preview server on port 4173
npm.cmd run preview -- --port 4173

# Execute automated Playwright screenshot capture script
node scripts/capture_screenshots.mjs
```

All 9 high-resolution application screenshots will be refreshed inside `docs/screenshots/`.

---

## 4. End-to-End User Journey Walkthrough

The simulator implements the university's mandatory 5-stage pedagogical workflow:
$$\text{USER INPUT} \longrightarrow \text{ALGORITHM} \longrightarrow \text{STEP-BY-STEP PROCESSING / VISUALIZATION} \longrightarrow \text{RESULT} \longrightarrow \text{VALIDATION}$$

### Stage 1: User Input (`Machine Editor` / `Dashboard`)
1. Click **Dashboard** in the sidebar to view executive summaries and one-click demo presets (`EX-01`, `EX-02`, `MM-05`).
2. Click **Machine Editor** to create custom Mealy or Moore machines:
   - Toggle between **Mealy Machine** (transition outputs) and **Moore Machine** (state outputs).
   - Enter state names (e.g. `q0`, `q1`, `IDLE`, `ACTIVE`). Radio buttons select the Initial State $q_0$.
   - Define multi-character input symbols $\Sigma$ (e.g. `0`, `1`, `req`, `ack`) and output symbols $\Gamma$ (e.g. `a`, `b`, `rem0`).
   - Use the interactive transition table to select destination states $\delta(q, a)$ and outputs $\lambda(q, a)$.
   - Real-time diagnostic panel validates 9 formal automata rules and reachability continuously.

### Stage 2: Algorithm (`Mealy → Moore` & `Moore → Mealy`)
1. For Mealy machines, navigate to **Mealy → Moore**:
   - Inspect **Panel A: Incoming Output Analysis** to see incoming output sets $\text{InOut}(p)$ and split decision badges.
   - Inspect **Panel B: State Correspondence Table** mapping each generated Moore state $(p, o)$ to its underlying Mealy state and dedicated initial state $(q_0, \perp)$.
   - Toggle `Reachable States Only` to prune or inspect unreachable state splitting.
2. For Moore machines, navigate to **Moore → Mealy**:
   - Inspect the **Pre-Input Initial Output Callout Banner** preserving $\lambda(q_0)$ at $t=0$.
   - Inspect the **Destination-State Output Projection Table** showing $\lambda'(q, a) = \lambda(\delta(q, a))$.

### Stage 3: Step-by-Step Processing & Graph Visualization (`Graph Studio` & Debugger)
1. Use the **Step Debugger Bar** on the conversion screens:
   - Click `Next Step`, `Previous Step`, or `Play` to animate the algorithm step-by-step.
   - Watch the active states and traversed edges glow on side-by-side directed state diagrams.
2. Click **Graph Studio** for a full-screen or side-by-side visual workspace:
   - Switch layout directions: `Horizontal (LR)`, `Vertical (TB)`, or `Circular`.
   - Pan and zoom freely with interactive mouse controls and fit-view.

### Stage 4: Result Inspection & Export (`Transition Tables`)
1. Click **Transition Tables** to view formal mathematical 6-tuples for both machines.
2. Inspect side-by-side transition matrices.
3. Click **Copy Markdown Tables** or **Copy LaTeX Tables** to export tables directly into research reports or presentations.
4. Click **Download JSON** to save the machine definition file (`.json`).

### Stage 5: Validation (`String Simulator` & `Equivalence Testing`)
1. Click **String Simulator**:
   - Enter an input string or click `ε (Empty)` or `Sample 00110`.
   - Step through execution and watch the input tape ribbon and dual graph canvases highlight states in lockstep.
   - Inspect the Step Trace table comparing Mealy vs. Moore outputs.
2. Click **Equivalence Testing**:
   - Set max string length bound $L$ (e.g. $L = 4$).
   - Click **Run Verification** to test all strings in $\Sigma^{\le L}$ (up to 2,048 strings safety cap).
   - Verify that 100% of strings pass output equivalence modulo initial state output!
   - Enter custom batches of test strings in the multi-line tester.

---

## 5. JSON Machine Specification Schema

Imported and exported JSON files follow Schema Version `1.0.0`:

```json
{
  "schemaVersion": "1.0.0",
  "id": "my-mealy-machine",
  "name": "Sequence 01 Detector",
  "type": "MEALY",
  "states": ["q0", "q1", "q2"],
  "inputAlphabet": ["0", "1"],
  "outputAlphabet": ["0", "1"],
  "initialState": "q0",
  "allowPartial": false,
  "transitions": {
    "q0": {
      "0": { "nextState": "q1", "output": "0" },
      "1": { "nextState": "q0", "output": "0" }
    },
    "q1": {
      "0": { "nextState": "q1", "output": "0" },
      "1": { "nextState": "q2", "output": "1" }
    },
    "q2": {
      "0": { "nextState": "q1", "output": "0" },
      "1": { "nextState": "q0", "output": "0" }
    }
  }
}
```
