# DDO budget estimation: Redux state and API integration

This document describes how DDO budget expenditure screens (**Creator / Verifier / Approver**) load data, keep drafts in Redux Toolkit, and connect to real HTTP APIs.

## Redux layout (process-wise)

The store is grouped by **process**, then by **sub-process** inside Budget Estimation:

```
state.processes.budgetEstimation.ddoBudgetExpenditure   ← DDO creator / verifier / approver (current)
state.processes.budgetEstimation.bcoBudgetExpenditure   ← BCO (planned)
state.processes.budgetEstimation.adminBudgetExpenditure ← planned
state.processes.budgetEstimation.fdBudgetExpenditure    ← planned
```

| Folder | Role |
|--------|------|
| `src/store/processes/index.js` | `processes` root (`combineReducers`). |
| `src/store/processes/budgetEstimation/index.js` | All budget-estimation sub-process reducers. |
| `src/store/processes/budgetEstimation/ddoBudgetExpenditure/` | DDO slice, thunks, selectors. |

Import from `@/store/processes/budgetEstimation` (or the DDO folder directly).

## Overview

| Layer | Location | Role |
|--------|-----------|------|
| UI | `src/pages/processes/BudgetExpenditure/CreateBudgetExpenditure.jsx`, `VerifyBudgetExpenditure.jsx`, `ApproveBudgetExpenditure.jsx` | Role pages using a shared hook and common grid/table components. |
| UI shared hook | `src/pages/processes/BudgetExpenditure/useDdoBudgetExpenditureRole.jsx` | Common fetch/save/submit workflow for `creator`, `verifier`, `approver`. |
| State | `src/store/processes/budgetEstimation/ddoBudgetExpenditure/ddoBudgetExpenditureSlice.js` | Schemes list, selected scheme, budget lines, server estimations, per-line draft overlay, load/save/submit status. |
| HTTP / mock | `src/services/budgetExpenditureDdoApi.js` | Single place to switch between **mock** and **axios** (`apiClient`). |

## Environment variables

| Variable | Purpose |
|----------|---------|
| `VITE_API_BASE_URL` | Base URL for the backend (passed to `apiClient`). When empty, the app defaults to **mock** mode unless `VITE_USE_BUDGET_EXPENDITURE_MOCK` forces mock. |
| `VITE_USE_BUDGET_EXPENDITURE_MOCK` | Set to `true` to **always** use mock data (useful while the API is incomplete). |

Mock mode is used when:

- `VITE_USE_BUDGET_EXPENDITURE_MOCK === 'true'`, or  
- `VITE_API_BASE_URL` is not set.

Implemented in `isBudgetExpenditureMockMode()` in `budgetExpenditureDdoApi.js`.

## Intended REST contract (reference)

Paths are centralized in `budgetExpenditureDdoPaths`. Adjust to match your backend; update only `budgetExpenditureDdoApi.js` if the response shape stays the same.

### 1. List schemes for the DDO

- **Method / path:** `GET /api/v1/budget-expenditure/ddo/schemes`
- **Response shape (expected):** array of `{ code: string, name: string, budgetLineCount: number }`  
  - Must match what `SchemeSelector` expects (`code`, `name`, `budgetLineCount`).

**Thunk:** `loadDdoSchemes` → `fetchDdoSchemes()`.

### 2. Workspace for a scheme (budget lines + estimations)

- **Method / path:** `GET /api/v1/budget-expenditure/ddo/schemes/{schemeCode}/workspace`
- **Query param (recommended):** `role=creator|verifier|approver`
- **Response shape (expected):**
  - `budgetLines`: same general shape as items in `MOCK_BUDGET_LINE_ITEMS` (see `mockData.js`: `id`, `srNo`, `budgetHead`, `scheme`, heads, amounts, etc.).
  - `estimations`: array of estimation records keyed by `budgetLineItemId`, with numeric fields such as `reviseEstimateCY`, `budgetEstimateNextYear`, `forwardEstimateY2`, `forwardEstimateY3`, `status`, `currentLevel`, `creatorRemarks`, optional `remarks`, outcome tags, etc.

**Thunk:** `loadDdoSchemeWorkspace({ schemeCode, role })` → `fetchDdoSchemeWorkspace(schemeCode, role)`.

For **verifier/approver**, the backend should return the same creator-submitted estimates for the requested scheme, with workflow status (`under_verification` / `under_approval`) appropriate to the role.

On success, the slice replaces `budgetLines`, `baseEstimations`, and **clears** `draftByLineId` for a clean server snapshot.

### 3. Save one line draft

- **Method / path:** `PUT /api/v1/budget-expenditure/ddo/estimations/{budgetLineItemId}/draft`
- **Body:** payload object with the fields the user edited (numbers, remarks, outcome fields, etc.).

**Thunk:** `persistDdoLineDraft({ budgetLineItemId, payload })` → `saveDdoEstimationDraft`.

The grid calls this when the user clicks **Save Draft** on a card (`onSaveLineDraft`). Field-level edits are also mirrored in Redux via `patchLineDraft` for a single source of truth before save.

### 4. Submit scheme to verifier

- **Method / path:** `POST /api/v1/budget-expenditure/ddo/schemes/{schemeCode}/submit`
- **Body (current frontend contract):**
  - `estimationIds`: string[] (includes temporary ids like `TEMP_*` from mock until the backend assigns real ids).
  - `estimations`: full merged array the UI would send for auditing or server-side validation.
  - `workspaceRole`: `creator|verifier|approver` (indicates which stage is submitting)

**Thunk:** `submitDdoWorkspace({ schemeCode, estimationIds, estimations, workspaceRole })` → `submitDdoSchemeEstimations`.

Triggered from **Submit All** / batch submit in the grid (`onBatchSubmit`).

## Redux state reference

| Field | Meaning |
|--------|---------|
| `schemes` | Scheme list for the selector. |
| `selectedSchemeCode` | Active scheme. |
| `filledSchemeCodes` | Schemes the user has moved away from (used for progress UI). |
| `schemeDraftsByCode` | Draft patches persisted per scheme for recovery across refresh/reload. |
| `schemeLineCompletionByCode` | Line-level completion state per scheme, used for submit gating. |
| `budgetLines` | Lines for the active scheme. |
| `baseEstimations` | Last loaded estimations from the server (or mock). |
| `draftByLineId` | Partial updates merged over `baseEstimations` in the UI. |
| `activeWorkspaceRole` | Role used in the last workspace fetch (`creator`, `verifier`, `approver`). |
| `selectDdoBudgetExpenditureMergedEstimations` | Selector: merged list passed as `estimations` into the grids. |

## Local persistence & recovery

DDO workflow state is persisted locally to support production scenarios like refresh/power cut/browser restart while filling large forms.

- Storage key format: `ddo-budget-expenditure:<role>:v1`
- Hydration action: `hydrateDdoBudgetExpenditure(...)`
- Persisted fields:
  - `selectedSchemeCode`
  - `filledSchemeCodes`
  - `schemeDraftsByCode`
  - `schemeLineCompletionByCode`

When a scheme workspace is loaded, drafts for that scheme are restored into `draftByLineId`.

## Creator submit gating

Creator can submit to verifier only when **all assigned schemes** are complete.

- Completeness rule per line: `reviseEstimateCY > 0` and `budgetEstimateNextYear > 0`.
- Completeness rule per scheme: completed line count >= scheme `budgetLineCount`.
- UI receives `canSubmitAllSchemes` and `submitBlockReason` to block submit in both card/table views.

## Wiring checklist for backend integration

1. Set `VITE_API_BASE_URL` in `.env` to your API root (no trailing slash required if your paths are absolute as in `apiClient`).
2. Ensure responses match the shapes above, or add a thin **mapper** inside `fetchDdoSchemes` / `fetchDdoSchemeWorkspace` / etc. before returning.
3. Align auth: if the API needs headers (Bearer token, tenant id), extend `src/services/apiClient.js` interceptors once; all budget calls go through `apiClient`.
4. Replace or narrow `estimationIds` / `estimations` in `submitDdoWorkspace` to match your API (e.g. only send deltas or server-generated ids).
5. After a successful submit, either refetch the workspace (`loadDdoSchemeWorkspace`) or patch `baseEstimations` in an extra reducer if the API returns updated statuses.

## Files touched by this feature

- `src/store/processes/` (process root + `budgetEstimation` + `ddoBudgetExpenditure` slice)
- `src/store/index.js` (registers `processes` reducer)
- `src/services/budgetExpenditureDdoApi.js`
- `src/pages/processes/BudgetExpenditure/CreateBudgetExpenditure.jsx`
- `src/pages/processes/BudgetExpenditure/VerifyBudgetExpenditure.jsx`
- `src/pages/processes/BudgetExpenditure/ApproveBudgetExpenditure.jsx`
- `src/pages/processes/BudgetExpenditure/useDdoBudgetExpenditureRole.jsx`
- `src/features/budget-expenditure/components/grid/SmartBudgetGrid.jsx` (optional callbacks, loading/error, scheme reset)
- `src/features/budget-expenditure/components/grid/TableBudgetGrid.jsx` (same, table view)
- `docs/PROCESS_DDO_BUDGET_ESTIMATION.md` (developer handoff process guide)
