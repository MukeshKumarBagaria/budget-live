# Application Routes

This document lists all routes currently configured in `src/App.jsx`.

## Base Path

- Router uses `BrowserRouter` with `basename` from `VITE_BASE_PATH` (normalized by removing trailing slash).
- Default fallback base path is `/budget`.
- Final URLs are: `<basename> + route-path`
  - Example: with base `/budget`, route `/login` is available at `/budget/login`.

## Route Guards

- `AuthRoute`: blocks authenticated users from auth pages and redirects to `/worklist/demand-head`.
- `ProtectedRoute`: requires `localStorage.user`; unauthenticated users are redirected to `/login`.
- `ProtectedRoute` can also enforce roles via `allowedRoles`.

## Public/Auth Routes

- `/login` -> `Login` (`AuthRoute`)

## Protected Layout Routes

All routes below render inside `MainLayout` and are protected by `ProtectedRoute`.

### Utility / Navigation

- `/ui-gallery` -> `UIComponentsGallery`
- `/worklist` -> redirect to `/worklist/demand-head`
- `/worklist/:headType` -> `BudgetWorklistPage`
- `/search-update/:headType` -> `BudgetSearchPage`

### Demand Master

- `/demand-master/create` -> `CreateDemandMaster` (`creator` only)
- `/demand-master/verify` -> `VerifyDemandMaster`
- `/demand-master/approve` -> `ApproveDemandMaster`

### Major Head Master

- `/major-head-master/create` -> `CreateMajorHead` (`creator` only)
- `/major-head-master/verify` -> `VerifyMajorHead`
- `/major-head-master/approve` -> `ApproveMajorHead`

### Sub Major Head Master

- `/sub-major-head-master/create` -> `CreateSubMajorHead` (`creator` only)
- `/sub-major-head-master/verify` -> `VerifySubMajorHead`
- `/sub-major-head-master/approve` -> `ApproveSubMajorHead`

### Minor Head Master

- `/minor-head-master/create` -> `CreateMinorHead` (`creator` only)
- `/minor-head-master/verify` -> `VerifyMinorHead`
- `/minor-head-master/approve` -> `ApproveMinorHead`

### Object Code Master

- `/object-code-master/create` -> `CreateObjectHead` (`creator` only)
- `/object-code-master/verify` -> `VerifyObjectHead`
- `/object-code-master/approve` -> `ApproveObjectHead`

### Detail Head Master

- `/detail-head-master/create` -> `CreateDetailHead` (`creator` only)
- `/detail-head-master/verify` -> `VerifyDetailHead`
- `/detail-head-master/approve` -> `ApproveDetailHead`

### Book Number Master

- `/book-no-master/create` -> `CreateBookNo` (`creator` only)
- `/book-no-master/verify` -> `VerifyBookNo`
- `/book-no-master/approve` -> `ApproveBookNo`

### Segment Code Master

- `/segment-code-master/create` -> `CreateSegmentHead` (`creator` only)
- `/segment-code-master/verify` -> `VerifySegmentHead`
- `/segment-code-master/approve` -> `ApproveSegmentHead`

### Budget Expenditure Estimation

**2-Step BCO Flow:**

The BCO process uses a two-step navigation pattern. The scheme selector does **not** appear on the DDO list (Step 1); it is only shown after a DDO is selected (Step 2).

- `/budget-expenditure` -> redirect to `/budget-expenditure/create`
- `/budget-expenditure/create` -> `CreateBudgetExpenditure` (`creator` only) — DDO card/table estimation
- `/budget-expenditure/verify` -> `VerifyBudgetExpenditure`
- `/budget-expenditure/approve` -> `ApproveBudgetExpenditure`
- `/budget-expenditure/bco-creator` -> `BCOCreatorBudgetExpenditure`
  - **Step 1** — Plain list of all DDOs assigned to the BCO (no scheme selection required at this stage).
  - **Step 2** — After clicking a DDO: scheme selector appears; selecting a scheme loads the workspace and shows the full DDO estimation table with BCO review/accept/edit/generate controls.
  - Supports both Card view and Table view (mirrors DDO `SmartBudgetGrid` / `TableBudgetGrid` layout with additional BCO Decision and BCO Actions columns).

Alias routes (same pages as the DDO estimation):

- `/budget-expenditure/ddo-creator` -> `CreateBudgetExpenditure` (`creator` only)
- `/budget-expenditure/ddo-verifier` -> `VerifyBudgetExpenditure`
- `/budget-expenditure/ddo-approver` -> `ApproveBudgetExpenditure`

Access URLs with default base path `/budget`:

| Description | URL |
|---|---|
| BCO Budget Expenditure | `/budget/budget-expenditure/bco-creator` |
| DDO Estimation (create) | `/budget/budget-expenditure/create` |
| DDO Estimation (verify) | `/budget/budget-expenditure/verify` |
| DDO Estimation (approve) | `/budget/budget-expenditure/approve` |

---

### Supplementary Budget

**Process starts at BCO level** (not DDO). The process uses a 2-step flow where the BCO selects budget lines in Step 1, then fills in the supplementary estimation form in Step 2.

- `/supplementary-budget` -> redirect to `/supplementary-budget/bco-creator`
- `/supplementary-budget/bco-creator` -> `BCOSupplementaryCreator`
  - **Step 1 — Scheme & Budget Line Selection.**
  - BCO selects a scheme via the scheme selector; budget lines for that scheme are loaded on demand (cached once loaded).
  - Budget lines are shown in a table with checkboxes. BCO can select any number of lines across multiple schemes.
  - A live summary panel on the right lists all selected lines grouped by scheme.
  - "Proceed to Estimation" navigates to Step 2 with the selected lines forwarded via `location.state`.
- `/supplementary-budget/bco-creator/estimate` -> `BCOSupplementaryEstimate`
  - **Step 2 — Supplementary Estimation Form.**
  - Redirects back to Step 1 if accessed directly without `location.state`.
  - Renders one expandable card per selected budget line.
  - Each card contains: system header (FY, Department, BCO Name, Supplementary Number), HOA details, current-year financial data (auto-populated), estimation inputs (Probable Expenditure, Total Requirement, Additional Requirement), Saving Mode section (optional), Centre/State Share inputs, and Remarks.
  - Footer: **Save Draft**, **Submit to BCO Verifier**, **Close**.
  - The back button (`navigate(-1)`) returns naturally to Step 1.

Access URLs with default base path `/budget`:

| Description | URL |
|---|---|
| BCO Supplementary — Line Selection | `/budget/supplementary-budget/bco-creator` |
| BCO Supplementary — Estimation Form | `/budget/supplementary-budget/bco-creator/estimate` |

---

## Index and Fallback

- Index route (`/`) inside protected layout -> redirect to `/login`
- Catch-all (`*`) -> `NotFound`
