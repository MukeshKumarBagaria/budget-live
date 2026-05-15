# Process Guide: BCO Budget Expenditure Estimation

This document explains the **BCO Creator** workflow end-to-end: what the screen does,
where the code lives, how state flows, which user-story rules are enforced, and how
to integrate real APIs / extend the screen.

> All amounts on this screen are stored and displayed in **Thousands** (₹1,000 = 1).
> Numbers are persisted unscaled in Redux and converted only at the display layer.

---

## 1. Business intent

A BCO (Budget Controlling Officer) sits between many DDOs and the BCO Verifier.
The BCO Creator follows a **2-step flow**:

### Step 1 — DDO List
- The BCO lands on a plain list of all DDOs assigned to them (no scheme selection required at this stage).
- The list shows DDO name and code.
- The BCO clicks **Review** on any DDO to proceed.

### Step 2 — DDO Review Estimates
After clicking a DDO, the BCO:

1. **Selects a scheme** from the scheme selector (scheme selection is deferred to this step so Step 1 stays clean).
2. **Reviews** the selected DDO's submissions for every budget line under the chosen scheme — displayed in the same table/card format the DDO used during estimation.
3. **Edits / accepts / rejects** individual DDO submissions inline.
4. **Generates system estimates** for DDOs that did not submit (per-line or bulk).
5. **Accepts all** via the "Accept All" button.
6. Uses **Card view** (expandable cards like `SmartBudgetGrid`) or **Table view** (sticky-column table like `TableBudgetGrid`), toggled by the view switcher.
7. The table view has all the same columns as the DDO submission screen (same show/hide toggle, filter, colour picker), plus two BCO-specific columns: **Decision** and **BCO Actions**.

After handling all DDOs in a scheme, the BCO:

8. **Consolidates** accepted submissions into one BCO-authoritative figure per line.
9. **Opens new budget lines** (HoA-master driven) with a ₹1 (Thousand) token amount.
10. Captures scheme-level **outcome / SDG / geography / sector** tagging.
11. Allocates **State / Centre share** for Centrally Sponsored Schemes (Σ = 100%).
12. Validates figures against **Total / Capital / Revenue ceilings** and the **Committee Year-wise Cap**, providing justification + attachment if exceeded.
13. **Submits** the consolidation to the BCO Verifier.

---

## 2. Code layout

```
src/
├── pages/processes/BudgetExpenditure/
│   ├── BCOCreatorBudgetExpenditure.jsx        ← thin orchestrator page (2-step flow)
│   └── useBcoCreatorWorkspace.jsx             ← all data + side-effects
│
├── features/budget-expenditure/
│   ├── components/bco-creator/               ← modular presentational components
│   │   ├── BCODDOListStep.jsx                ← Step 1: plain DDO list (no scheme)
│   │   ├── BCODDODetailStep.jsx              ← Step 2: scheme picker + estimation table
│   │   ├── BCOSubmissionBadge.jsx            ← status pill (pending/accepted/rejected/…)
│   │   ├── BCODDOSubmissionRow.jsx           ← single DDO submission (edit/accept/reject)
│   │   ├── BCOStatsRow.jsx                   ← 6-tile KPI row
│   │   ├── BCOViewToggle.jsx                 ← view mode toggle
│   │   ├── BCOSchemeView.jsx                 ← scheme-centric grid table (legacy view)
│   │   ├── BCOLineExpandedPanel.jsx          ← sub-table per expanded budget line
│   │   ├── BCODDOView.jsx                    ← DDO-centric card list (legacy view)
│   │   ├── BCOBudgetLineRow.jsx              ← stand-alone expandable row (utility)
│   │   ├── AddBudgetLineDialog.jsx
│   │   ├── SchemePlanningPanel.jsx           ← Outcome / SDG / Geography / Sector
│   │   ├── ShareAllocationPanel.jsx          ← State / Centre / Others %
│   │   ├── CeilingPanel.jsx                  ← Ceiling + Committee cap + breach
│   │   └── index.js                          ← barrel
│   └── data/
│       └── bcoCreatorMocks.js                ← HoA Masters, ceilings, planning config,
│                                                all DDOs (scheme-independent),
│                                                assigned DDOs per scheme, system estimate
│                                                generator, Major Head → nature classifier
│
├── services/
│   └── budgetExpenditureBcoApi.js            ← API contract + mock fallback
│                                                (includes fetchBcoAllDDOs for Step 1)
│
└── store/processes/budgetEstimation/bcoBudgetExpenditure/
    ├── bcoBudgetExpenditureSlice.js          ← state, reducers, thunks, selectors
    └── index.js                              ← barrel re-export
```

---

## 3. Redux state shape

Mounted at:

`state.processes.budgetEstimation.bcoBudgetExpenditure`

```jsonc
{
    // All DDOs assigned to this BCO — scheme-independent (used in Step 1)
    "allDDOs": [ { "code": "DDO/2304/001", "name": "District Treasury Officer, Bhopal" } ],
    "allDDOsStatus": "idle" | "loading" | "succeeded" | "failed",

    // Scheme list (populated on mount; drives scheme selector in Step 2)
    "schemes": [...],
    "schemesLoadStatus": "succeeded",

    // Active workspace (loaded only after a DDO + scheme are selected in Step 2)
    "selectedDDOCode": "DDO/2304/001",  // set when DDO is clicked in Step 1
    "selectedSchemeCode": "2304",        // set when scheme is chosen in Step 2
    "viewMode": "scheme" | "ddo",

    // Server-loaded workspace data (for the selected scheme)
    "budgetLines":            [...],
    "submissions":            [...],
    "assignedDDOs":           [...],   // all DDOs under this BCO for the scheme
    "schemePlanningConfig":   { requiresOutcome, requiresSDG, requiresGeography, isCentrallySponsored, segmentCode, yearlyCap },
    "ceilings":               { total, capital, revenue },
    "yearlyCap":              500000,

    // User decisions / edits (persisted across sessions via localStorage)
    "decisionsBySubmissionId":   { "DDO_SUB_…": "accepted|rejected|pending" },
    "editsBySubmissionId":       { "DDO_SUB_…": { re, be1, be2, be3, remarks } },
    "consolidatedDraftByLineId": { "BL001":     { re, be1, be2, be3, remarks, source } },
    "newBudgetLinesByScheme":    { "2304": [...] },

    // Scheme-level panels (persisted)
    "schemePlanningByScheme":     { "2304": { social, sdgs, geography, sector } },
    "shareAllocationByScheme":    { "2304": { state, centre, others, segmentCode } },
    "ceilingBreachByScheme":      { "2304": { extraAmount, justification, attachmentName } },
    "committeeCapBreachByScheme": { "2304": { justification, attachmentName } },

    // Async flags
    "workspaceLoadStatus": "succeeded",
    "saveStatus":          "idle",
    "submitStatus":        "idle"
}
```

### Selectors

| Selector | Returns |
|---|---|
| `selectBcoBudgetExpenditureState` | The full slice state |
| `selectBcoRows` | Per-line consolidated rows (BCO override > accepted aggregate). Includes BCO-new lines. |
| `selectBcoTotals` | Total / Capital / Revenue BE1 vs ceilings + yearly cap breach flags |
| `selectBcoSchemeStats` | Header KPIs (DDO counts, submissions, pending, accepted, system-gen) |
| `selectBcoCanSubmit` | `{ canSubmit: boolean, reason: string }` — guards Submit button |

### Actions cheat-sheet

| Action | Purpose |
|---|---|
| `chooseBcoDDO(code)` | Set `selectedDDOCode` when DDO is clicked in Step 1 |
| `chooseBcoScheme(code)` | Set scheme **and clear DDO** (used when switching scheme at page level) |
| `chooseBcoSchemeForReview(code)` | Set scheme **without clearing DDO** (used in Step 2 scheme selector) |
| `setBcoViewMode("scheme"\|"ddo")` | Toggle card / table view |
| `setSubmissionDecision` | Per-submission accept / reject / pending |
| `acceptAllSubmissionsForLine` | Bulk accept across one budget line |
| `acceptAllSubmissionsForDDO` | Bulk accept across one DDO |
| `acceptAllSubmissionsForScheme` | Bulk accept across the entire scheme |
| `editDDOSubmission` | Patch a DDO submission's RE / BE1-3 / remarks (BCO override) |
| `resetDDOSubmissionEdits` | Discard BCO edits and re-use DDO-reported values |
| `discardDDOSubmission` | Reject (excludes from consolidation) |
| `injectSystemSubmissionForDDO` | Generate a system estimate on behalf of a non-submitted DDO |
| `setBcoConsolidatedLineDraft` | Manually override the BCO consolidated figure for a line |
| `applySystemEstimateAtBCOLevel` | BCO-level system estimate for a line |
| `resetBcoConsolidatedLineDraft` | Drop override; go back to accepted aggregate |
| `addBcoNewBudgetLine` | Open a new budget line under the scheme (HoA-master driven) |
| `removeBcoNewBudgetLine` | Undo a newly opened budget line before submit |
| `setSchemePlanning` | Outcome / SDG / Geography / Sector (scheme-level) |
| `setShareAllocation` | State / Centre / Others % for CSS |
| `setCeilingBreach` | Justification + attachment for ceiling exceedance |
| `setCommitteeCapBreach` | Justification + attachment for Year-wise Cap exceedance |
| `hydrateBcoBudgetExpenditure` | Replay localStorage snapshot on mount |
| `resetBcoBudgetExpenditure` | Reset slice (mount-time, before hydrate) |

---

## 4. UI architecture

### 4.1 Page (`BCOCreatorBudgetExpenditure.jsx`)

Thin orchestrator. Renders:

- **Header**: title, step indicator (Step 1 / Step 2 pill), Save Draft, Submit to Verifier.
- **Step 1** (`BCODDOListStep`): plain table of all DDOs (`allDDOs`) with a Review button per row. Shown when `selectedDDOCode` is null.
- **Step 2** (`BCODDODetailStep`): scheme selector + full estimation table. Shown when `selectedDDOCode` is set.

Navigating Back from Step 2 dispatches `chooseBcoDDO(null)` and `chooseBcoSchemeForReview(null)`.

### 4.2 Hook (`useBcoCreatorWorkspace.jsx`)

Single source of truth for:

- Mount-time: reset slice → hydrate localStorage → `loadBcoAllDDOs()` (scheme-independent DDO list) → `loadBcoSchemes()`.
- Watch `selectedSchemeCode` → `loadBcoSchemeWorkspace(schemeCode)` (auto-triggered by the `useEffect` whenever scheme changes).
- Persist slice-of-interest to localStorage on every relevant state change.
- Exposes `onSchemeSelectForDDO` (dispatches `chooseBcoSchemeForReview`) for use in Step 2, keeping DDO selection intact.
- Exposes `ddoListEnriched` (scheme-specific submission data per DDO) and `allDDOs` (plain list for Step 1).
- Wraps every Redux dispatch in a typed callback (`onSetSubmissionDecision`, `onGenerateForDDO`, `onAcceptAllForDDO`, etc.).
- Toast messaging for save / submit.

### 4.3 Step 1 — `BCODDOListStep.jsx`

- Accepts `allDDOs: { code, name }[]` and `onSelectDDO` callback.
- Renders a simple responsive table: #, DDO Name, DDO Code, Review button.
- An info banner shows total assigned DDO count.
- No scheme context, no submission stats at this stage.

### 4.4 Step 2 — `BCODDODetailStep.jsx`

Top-level sections:

1. **Breadcrumb** — "← Back to DDO List / Step 2 of 2".
2. **DDO Identity Bar** — name, code, status badge, accepted/total count, view toggle (Table / Card), Accept All / Generate All buttons.
3. **Scheme Selector** (`SchemeSelector`) — appears below the identity bar; selecting a scheme dispatches `chooseBcoSchemeForReview` → triggers workspace load.
4. **Loading / empty state** — shown while workspace is loading or before a scheme is selected.
5. **Table View** (`TableView` inside the component) — sticky-column table matching the DDO `TableBudgetGrid` layout exactly:
   - Same default visible columns: Sr No, Budget Head, Detail Head Nomenclature, Trend, BE (prev), Exp (prev), BE (curr), Allot (curr), Exp Cutoff, Proposed Exp, Total RE, % RE/BE, BE1, % BE1/BE, BE2, BE3, DDO Remarks.
   - Same hidden-by-default columns: Demand No, Major Head, Sub Major, Minor Head, Segment, DDO Code, C/V, Object Head, Detail Head, Object Nomenclature, Scheme Name.
   - Same **Columns** toggle popover (All / Essential presets + per-column checkboxes).
   - Same per-column **Filter** and **Colour** controls.
   - Same sticky Σ footer (RE total + BE1 total).
   - Two BCO-specific columns always visible: **Decision** (status badge) and **BCO Actions** (Edit / Reset / Reject / Accept buttons).
   - Editing a row turns the estimate cells amber; Save/Cancel buttons replace the Edit icon.
6. **Card View** — same expandable card layout as `SmartBudgetGrid` with BCO action bar per card.

### 4.5 Other modular components (unchanged)

- `BCOSchemeView` — scheme-centric grid (available for future use).
- `BCOLineExpandedPanel`, `BCODDOView`, `BCODDOSubmissionRow` — used inside the legacy scheme view.
- `AddBudgetLineDialog`, `SchemePlanningPanel`, `ShareAllocationPanel`, `CeilingPanel`.

---

## 5. User-story rules implemented

| Rule ID | Where |
|---|---|
| RM_BCO_01 | `getAllBCODDOs` (scheme-independent DDO list) + `getBCOAssignedDDOs` (per-scheme DDO list) |
| RM_BCO_02 | Scheme selector in Step 2 + `loadBcoSchemeWorkspace(schemeCode)` |
| RM_BCO_03 | `aggregateAcceptedForLine` inside slice; surfaced via `selectBcoRows` |
| RM_BCO_04 | `SchemePlanningPanel` checks `planningConfig.requiresOutcome/SDG/Geography/Sector` |
| RM_BCO_05 | `setSubmissionDecision`; only `accepted` enters `aggregateAcceptedForLine` |
| RM_BCO_06 | `generateSystemEstimateFor` + `injectSystemSubmissionForDDO` |
| RM_BCO_07 | An `accepted` decision freezes the submission in `aggregateAcceptedForLine` |
| RM_BCO_08 | `acceptAllSubmissionsForLine` / `…ForDDO` / `…ForScheme` |
| RM_BCO_09 | Only `decision === "accepted"` is summed |
| RM_BCO_14 | `selectBcoTotals` flags `exceedsTotal/Capital/Revenue` |
| RM_BCO_15 | `CeilingPanel` requires `justification` + `attachmentName`; `selectBcoCanSubmit` gates |
| RM_BCO_17 | `selectBcoCanSubmit` enforces non-zero RE / BE1-3 across all lines |
| RM_BCO_25 | `getAccountNatureFromMajorHead`, surfaced in `AddBudgetLineDialog` and line badges |
| RM_BCO_26 | `ShareAllocationPanel` Σ % validation; `selectBcoCanSubmit` enforces 100% |
| RM_BCO_27–30 | Encoded in `generateSystemEstimateFor` (extend with real DA/3%/4% rules) |

---

## 6. Submit gating

`selectBcoCanSubmit` returns `{ canSubmit, reason }`. The Submit button is
disabled and shows the `reason` as a tooltip + amber chip. Submission is allowed
only when **all** of the below pass:

1. At least one row exists.
2. Every row has positive RE, BE1, BE2, BE3.
3. If ceiling exceeded (Total / Capital / Revenue) → `justification` + `attachmentName` mandatory.
4. If Committee Year-wise Cap exceeded → `justification` + `attachmentName` mandatory.
5. For CSS schemes, State + Centre + Others = 100% exactly.

---

## 7. Persistence and recovery

The hook writes the slice-of-interest to `localStorage[bco-budget-expenditure:v1]`
on every relevant change. On mount, the hook resets the slice and hydrates from
storage **before** fetching.

- A page refresh **never** loses BCO decisions, edits, drafts, planning, share, or ceiling justification.
- Clearing local storage = clean slate.
- Server-side draft (`persistBcoDraft`) is the second tier of durability — saved on explicit "Save Draft" click.

---

## 8. API contract

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/v1/budget-expenditure/bco/ddos` | GET | All DDOs assigned to BCO (scheme-independent — Step 1) |
| `/api/v1/budget-expenditure/bco/schemes` | GET | Schemes assigned to the BCO (used in Step 2 scheme selector) |
| `/api/v1/budget-expenditure/bco/schemes/{schemeCode}/workspace` | GET | Workspace bundle for a scheme |
| `/api/v1/budget-expenditure/bco/consolidation/draft` | PUT | Save BCO draft |
| `/api/v1/budget-expenditure/bco/consolidation/submit` | POST | Submit consolidation to verifier |

### `/ddos` response shape

```ts
type BcoDDO = {
    code: string;   // e.g. "DDO/2304/001"
    name: string;   // e.g. "District Treasury Officer, Bhopal"
};
```

### Workspace bundle

```ts
type BcoWorkspace = {
    budgetLines: BudgetLine[];
    submissions: Submission[];       // submissionSource: "ddo" | "system"
    assignedDDOs: { code: string; name: string; status: string; order: number }[];
    schemePlanningConfig: {
        requiresOutcome: boolean;
        requiresSDG: boolean;
        requiresGeography: boolean;
        requiresSector: boolean;
        isCentrallySponsored: boolean;
        segmentCode: "0700" | "1500" | null;
        yearlyCap: number;           // in Thousands
    };
    ceilings: { total: number; capital: number; revenue: number };
    yearlyCap: number;
};
```

### Mock fallback

`budgetExpenditureBcoApi.js` has three modes:

1. **Implicit mock** — `VITE_API_BASE_URL` is empty → all calls resolve from mocks.
2. **Explicit mock** — `VITE_USE_BUDGET_EXPENDITURE_MOCK=true` always uses mocks.
3. **API + fallback** — base URL configured but response is empty/invalid/errors → mock is substituted transparently.

---

## 9. Extending the screen

| Requirement | Where to add |
|---|---|
| Real DA / increment rules (RM_BCO_27–29) | `generateSystemEstimateFor` in `bcoCreatorMocks.js` |
| Auth-driven DDO list | Replace `getAllBCODDOs()` with a real `/ddos` endpoint response |
| Submission status in Step 1 list | Extend `BcoDDO` response to include `submittedSchemeCount`, `pendingSchemeCount` |
| Per-line breakup capture | New dialog launched from BCO Actions column |
| Audit trail viewer | New side-panel + endpoint `GET /…/{lineId}/audit` |
| Pagination / virtualisation | Replace `TableView` inner table with windowed list |

---

## 10. Handoff checklist for the next developer

1. **`/ddos` endpoint** — implement `GET /api/v1/budget-expenditure/bco/ddos` so Step 1 loads real BCO-scoped DDO assignments.
2. **`chooseBcoSchemeForReview` vs `chooseBcoScheme`** — `chooseBcoSchemeForReview` sets scheme without resetting `selectedDDOCode`; always use this in Step 2. `chooseBcoScheme` (which clears DDO) is for top-level scheme switches only.
3. **Auth** — replace mock `assignedDDOs` and `schemes` with the real list from the logged-in BCO's scope.
4. **Backend wiring** — implement the five endpoints in §8 and remove mock fallback when API is stable.
5. **Rule engine** — back the system estimate generator with the IFMIS rule engine (RM_BCO_06, RM_BCO_27..30).
6. **Audit trail** — add server-side capture of every edit/accept/reject/discard with before/after diff (RM_BCO_18).
7. **Submit workflow** — on Submit response, transition workspace to read-only; status becomes "Submitted".
8. **Verifier handoff** — ensure submitted scheme appears in the BCO Verifier worklist with the same `consolidatedRows` payload.
