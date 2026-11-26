# DEFECT REGISTER AND QUALITY ASSURANCE LOG
## CSET302 Automata Theory & Computability — Topic 14: Mealy ↔ Moore Simulator
### Project Team: Tutorial Batch `[TUTORIAL_BATCH_CODE]` — Group of 5 Students
**Document Status**: Final Verified Log (November 2026)

---

## 1. Quality Assurance Strategy & Defect Lifecycle

Every defect identified during the development, compilation, and automated test execution cycles was categorized by severity, isolated to its exact root cause, resolved in source code, and subjected to automated regression testing until 100% pass rates were achieved.

### Defect Severity Classification:
- **Critical (P1)**: Prevents mathematical correctness, causes crash, or breaks build.
- **High (P2)**: Incorrect algorithmic step narration or broken UI layout.
- **Medium (P3)**: Type mismatch or test fixture alignment issue.
- **Low (P4)**: Code documentation, unused imports, or formatting warnings.

---

## 2. Comprehensive Defect Register

| Defect ID | Severity | Module / Location | Defect Description | Root Cause | Corrective Action & Verification | Status |
| :---: | :---: | :--- | :--- | :--- | :--- | :---: |
| **DEF-001** | **P3** | `src/core/tokenizer.ts`<br>`tests/unit/mealyToMoore.test.ts` | `TypeError: rawInput.trim is not a function` during batch test vector ingestion. | In `test_vectors_verified.json`, `sample.input` is already an array of string tokens (e.g. `['a', 'b']`) rather than a raw string. `tokenizeInputString` called `.trim()` directly on the parameter. | Enhanced `tokenizeInputString` to accept `string | string[]`. If given an array, it validates each element against the input alphabet and returns immediately without string splitting. Verified in 17 unit tests. | **CLOSED** |
| **DEF-002** | **P3** | `src/core/mooreToMealy.ts`<br>`tests/unit/mooreToMealy.test.ts` | `AssertionError: expected null to be undefined` on test fixture `MoM-07` (Partial Moore Machine). | In canonical TypeScript domain models, undefined transitions are represented explicitly as `{ nextState: null, output: null }`. In JSON fixture `MoM-07`, undefined transition keys were omitted, returning `undefined`. | Coalesced fixture values with `?? null` in test assertions: `(rawTest.expectedMealy.delta?.[q]?.[a] ?? null)`. Standardized null representation across both models. | **CLOSED** |
| **DEF-003** | **P2** | `tests/unit/simulator.test.ts` | Test expecting `PARTIAL_HALT` received `COMPLETE` on input `['0', '1']`. | In fixture `partialMealy`, `q0` had transition `1 -> null`, but transition on `0` transitioned to `q1`, which had a complete definition. Input `['0', '1']` navigated to `q1` and did not traverse the undefined branch of `q0`. | Updated test input string to `['1']` to directly traverse `q0` on symbol `1`, triggering immediate partial halt at step 1 as designed. Verified `status === 'PARTIAL_HALT'`. | **CLOSED** |
| **DEF-004** | **P1** | `src/components/views/MooreToMealyView.tsx` | Production build error `TS1382: Unexpected token. Did you mean '{">"}' or '&gt;'?` | Raw transition edge template `{row.sourceState} --{row.inputSymbol} / {row.destinationStateOutput}--> {row.destinationState}` contained unescaped `>` in JSX child position. | Enclosed the entire edge text string in a template literal expression: ``{`${row.sourceState} --${row.inputSymbol} / ${row.destinationStateOutput}--> ${row.destinationState}`}``. Verified in `tsc -b`. | **CLOSED** |
| **DEF-005** | **P1** | `src/components/graph/AutomataGraphCanvas.tsx` | Build error `TS2339: Property 'initialNodes' does not exist on type '{ nodes: Node[]; edges: Edge[]; }'`. | `getLayoutedElements` returned `{ nodes: layoutedNodes, edges: layoutedEdges }`, but the canvas component attempted destructuring as `{ initialNodes, initialEdges }`. | Corrected destructuring syntax to `{ nodes: initialNodes, edges: initialEdges }`. Build passed cleanly with 0 errors. | **CLOSED** |
| **DEF-006** | **P4** | `src/components/views/DocumentationHelpView.tsx` | Build error `TS2304: Cannot find name 'Network'`. | Icon component `<Network>` was used in JSX card header but omitted from `lucide-react` import statement. | Added `Network` to the import list in `DocumentationHelpView.tsx`. Clean build confirmed. | **CLOSED** |

---

## 3. Automated Test Execution Summary

- **Total Test Suites**: 6 suites (`validator`, `mealyToMoore`, `mooreToMealy`, `simulator`, `equivalence`, `serializer`)
- **Total Tests Executed**: 60 test cases
- **Passed**: 60 (100.0%)
- **Failed**: 0 (0.0%)
- **Test Duration**: 3.95s
- **Zero-Defect Gate**: ACHIEVED.
