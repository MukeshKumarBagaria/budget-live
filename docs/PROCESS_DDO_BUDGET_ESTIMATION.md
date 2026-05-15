# Process Guide: DDO Budget Expenditure Estimation

This guide explains the end-to-end DDO budget estimation process and how it is implemented in code, so another developer can safely continue the work.

## Business flow

1. DDO user gets assigned multiple schemes.
2. Each scheme has multiple budget lines.
3. User selects a scheme and fills all required budget line fields:
   - `reviseEstimateCY`
   - `budgetEstimateNextYear`
4. User repeats for all assigned schemes.
5. Only after all assigned schemes are complete, creator can submit to verifier.
6. Verifier and approver stages fetch creator-submitted data for review/forwarding.

## Code structure

- Process root: `src/store/processes/`
- Budget estimation process: `src/store/processes/budgetEstimation/`
- DDO sub-process: `src/store/processes/budgetEstimation/ddoBudgetExpenditure/`
- Shared page hook: `src/pages/processes/BudgetExpenditure/useDdoBudgetExpenditureRole.jsx`
- Role pages:
  - `CreateBudgetExpenditure.jsx`
  - `VerifyBudgetExpenditure.jsx`
  - `ApproveBudgetExpenditure.jsx`

## State model (DDO slice)

Mounted at:

`state.processes.budgetEstimation.ddoBudgetExpenditure`

Important fields:

- `schemes`: assigned scheme list.
- `selectedSchemeCode`: current scheme in UI.
- `budgetLines`: current scheme line items.
- `baseEstimations`: backend/mock estimations for current scheme.
- `draftByLineId`: in-memory active-scheme draft overlay.
- `schemeDraftsByCode`: persisted drafts per scheme.
- `schemeLineCompletionByCode`: completion flags per line per scheme.
- `filledSchemeCodes`: derived completed schemes for progress.
- `activeWorkspaceRole`: last loaded role (`creator`, `verifier`, `approver`).

## Persistence & resilience

To handle refresh/light-cut/browser restart scenarios:

- Local storage key format: `ddo-budget-expenditure:<role>:v1`
- Persisted payload includes:
  - `selectedSchemeCode`
  - `filledSchemeCodes`
  - `schemeDraftsByCode`
  - `schemeLineCompletionByCode`
- On mount, hook hydrates persisted state via `hydrateDdoBudgetExpenditure`.
- When workspace loads for a scheme, saved drafts for that scheme are restored into `draftByLineId`.

## Submission gating rules

Creator submit is blocked until all assigned schemes are complete:

- For each scheme, completed line count must be >= `budgetLineCount`.
- Completion is tracked at line level in `schemeLineCompletionByCode`.
- Grid/table submit buttons receive:
  - `canSubmitAllSchemes`
  - `submitBlockReason`

If blocked, the user sees a clear toast and submit is prevented.

## API behavior

API utility: `src/services/budgetExpenditureDdoApi.js`

- Supports role-aware workspace loading:
  - `fetchDdoSchemeWorkspace(schemeCode, role)`
- Supports role-aware submit:
  - `submitDdoSchemeEstimations(schemeCode, body, workspaceRole)`
- Has safe fallback to mock data when API returns empty/invalid shape or fails (unless explicitly forced mock mode).

## Extension pattern (BCO/Admin/FD)

When adding new sub-processes:

1. Create sibling folder under `budgetEstimation` (e.g. `bcoBudgetExpenditure`).
2. Add dedicated slice, selectors, and role-aware hook.
3. Keep state and persistence isolated per sub-process.
4. Register reducer in `budgetEstimation/index.js`.
5. Reuse grid components with process-specific submit gating rules.

## Quick troubleshooting

- No schemes visible:
  - check `VITE_API_BASE_URL`, network response shape, and scheme fallback logs.
- Data disappears after refresh:
  - confirm local storage key exists and hydrate action is dispatched.
- Submit button disabled:
  - ensure every scheme has required fields filled for all budget lines.
