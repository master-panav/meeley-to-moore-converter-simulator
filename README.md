# CSET302: Mealy ↔ Moore Machine Conversion & Output Equivalence Simulator
## Bennett University • School of Computer Science Engineering and Technology (SCSET)
### Course Project — Topic 14: Mealy ↔ Moore Conversion

---

## 1. Project Overview

This repository contains the complete, mathematically verified, and production-grade **Mealy ↔ Moore Machine Conversion and Output Equivalence Simulator** developed for **Bennett University Course CSET302 (Automata Theory & Computability) — Topic 14**.

The application strictly implements the university's prescribed 5-stage pedagogical workflow:
$$\text{USER INPUT} \longrightarrow \text{ALGORITHM} \longrightarrow \text{STEP-BY-STEP PROCESSING / VISUALIZATION} \longrightarrow \text{RESULT} \longrightarrow \text{VALIDATION}$$

### Key Engineering Features:
- **Dedicated Pre-Input Initial State $(q_0, \perp)$**: Solves the classical zero-input output fabrication flaw on empty string $\varepsilon$ and eliminates re-entry collisions on $q_0$.
- **Destination Output Projection**: Exact $\lambda'(q, a) = \lambda(\delta(q, a))$ rule with explicit retention of pre-input initial output metadata.
- **Custom Directed Graph Canvas**: React Flow (`@xyflow/react`) with custom cubic Bézier self-loops, $\pm 38\text{px}$ bidirectional curved offsets, and fractional Moore cards.
- **Lockstep String Simulator**: Dual-machine synchronous execution with animated tape ribbon and step-by-step trace matching.
- **Bounded Exhaustive Equivalence Suite**: Automated testing over $\Sigma^{\le L}$ up to 2,048 strings.
- **Zero-Defect Quality Gate**: 60 automated unit and property tests passing at 100%.

---

## 2. Quick-Start Guide (Windows PowerShell)

```powershell
# 1. Navigate to simulator directory
Set-Location -Path ".\cset302-mealy-moore-simulator"

# 2. Install dependencies (100% Permissive: MIT / Apache-2.0)
npm.cmd install

# 3. Run automated test suite (60 tests, 100% pass)
npm.cmd run test:run

# 4. Compile production build
npm.cmd run build

# 5. Launch local development server
npm.cmd run dev
```

Visit **http://localhost:5173/** in your web browser.

---

## 3. High-Resolution Application Screenshots

All screenshots below were captured from the running application using Playwright (`npm.cmd run capture:screenshots`):

| View | Screenshot |
| :--- | :--- |
| **01. Executive Dashboard** | ![Dashboard](docs/screenshots/01_dashboard_overview.png) |
| **02. Dynamic Machine Editor** | ![Editor](docs/screenshots/02_machine_editor_mealy.png) |
| **03. Mealy → Moore State Splitting** | ![Mealy to Moore](docs/screenshots/03_mealy_to_moore_conversion.png) |
| **04. Moore → Mealy Output Projection** | ![Moore to Mealy](docs/screenshots/04_moore_to_mealy_conversion.png) |
| **05. Interactive Graph Studio** | ![Graph Studio](docs/screenshots/05_graph_visualization_studio.png) |
| **06. Step-by-Step Debugger** | ![Debugger](docs/screenshots/06_step_by_step_debugger.png) |
| **07. Dual String Simulator** | ![Simulator](docs/screenshots/07_string_simulator_lockstep.png) |
| **08. Equivalence Testing Suite** | ![Equivalence](docs/screenshots/08_equivalence_checker_exhaustive.png) |
| **09. Validation Diagnostics** | ![Diagnostics](docs/screenshots/09_validation_error_diagnostics.png) |

---

## 4. Academic Deliverables Map (`docs/`)

All required academic documentation is organized inside `docs/`:

1. [`docs/M1_Specification_and_Design_Report.md`](docs/M1_Specification_and_Design_Report.md) — Complete Milestone 1 (5 Marks) design & specification evidence package.
2. [`docs/M2_Final_Technical_Report.md`](docs/M2_Final_Technical_Report.md) — Complete Milestone 2 (9 Marks) 12-chapter technical report embedding real screenshots.
3. [`docs/Test_Execution_Report.md`](docs/Test_Execution_Report.md) — 60-test verification matrix across `VAL-01..09`, `MM-01..10`, `MoM-01..07`, `EX-01..04`.
4. [`docs/Presentation_Slides.md`](docs/Presentation_Slides.md) — 15-slide presentation deck with speaker notes and demo cues for the 5-member team.
5. [`docs/Viva_and_Demo_Guide.md`](docs/Viva_and_Demo_Guide.md) — 5-minute live demo script and 25 faculty viva Q&A.
6. [`docs/User_and_Build_Manual.md`](docs/User_and_Build_Manual.md) — Installation, build commands, and UI guide.
7. [`docs/Individual_Contribution_Record.md`](docs/Individual_Contribution_Record.md) — 5-student tutorial batch contribution record.
8. [`docs/Defect_Register_and_QA_Log.md`](docs/Defect_Register_and_QA_Log.md) — Defect register and QA log.

---

## 5. Team Contribution (Tutorial Batch `[TUTORIAL_BATCH_CODE]`)

- `[STUDENT_1_NAME]` (`[STUDENT_1_ENROLLMENT_NO]`) — Lead Systems Architect & Theory Specialist
- `[STUDENT_2_NAME]` (`[STUDENT_2_ENROLLMENT_NO]`) — Core Algorithms Engineer
- `[STUDENT_3_NAME]` (`[STUDENT_3_ENROLLMENT_NO]`) — Graph Visualization Specialist
- `[STUDENT_4_NAME]` (`[STUDENT_4_ENROLLMENT_NO]`) — Simulator & Equivalence Specialist
- `[STUDENT_5_NAME]` (`[STUDENT_5_ENROLLMENT_NO]`) — QA Automation Lead & Technical Author
