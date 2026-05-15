# Process Guide: BCO Supplementary Budget

This document explains the **Supplementary Budget — BCO Creator** workflow: business
intent, screen flow, code layout, field specifications, data flow, API contract, and
the handoff checklist.

> All estimation amounts are in **₹ Thousands**.

---

## 1. Business intent

A supplementary budget is an additional grant of funds approved mid-year when
the original budget estimate is insufficient. The **BCO Creator** is the **first
actor** in this workflow (unlike DDO Budget Expenditure, which starts at the DDO
level). The BCO:

1. Identifies which budget head combinations (scheme + line items) require supplementary
   funds.
2. Fills in the supplementary estimation form for each selected budget line.
3. Submits the request to the **BCO Verifier** for review.

Up to **three supplementary cycles** (1st / 2nd / 3rd) may occur in a financial year.

---

## 2. 2-Step screen flow

### Step 1 — Scheme & Budget Line Selection

Route: `/supplementary-budget/bco-creator`  
Component: `BCOSupplementaryCreator.jsx`

- The BCO selects a scheme using the **SchemeSelector** (same pill component used
  in DDO estimation).
- Budget lines for the selected scheme are loaded on demand and cached in component
  state (no Redux required here).
- Lines are shown in a searchable table with **checkboxes** — row click or checkbox
  to select.
- A **Select All / Deselect All** toggle operates on the currently visible
  (filtered) lines.
- A **live summary panel** on the right shows all selected lines grouped by scheme
  with individual × remove buttons.
- The BCO can switch between schemes freely; selections are retained per scheme.
- The **Proceed to Estimation** button is enabled once ≥ 1 line is selected.
- Selected lines are forwarded to Step 2 via React Router `location.state`.

### Step 2 — Supplementary Estimation Form

Route: `/supplementary-budget/bco-creator/estimate`  
Component: `BCOSupplementaryEstimate.jsx`

- If the page is accessed directly without `location.state`, it redirects to Step 1.
- The **Back** button (`navigate(-1)`) returns to Step 1 naturally.
- One **expandable card** is rendered per selected budget line.
- A sticky **footer** at the bottom provides: Save Draft · Submit to BCO Verifier · Close.

---

## 3. Code layout

```
src/
├── pages/processes/SupplementaryBudget/
│   ├── BCOSupplementaryCreator.jsx    ← Step 1: scheme + line selection
│   └── BCOSupplementaryEstimate.jsx   ← Step 2: per-line estimation form
│
├── features/supplementary-budget/
│   ├── components/
│   │   └── SchemeLinePicker.jsx       ← Step 1 UI component (scheme selector
│   │                                     + budget line table + summary panel)
│   └── data/
│       └── supplementaryBudgetMocks.js← getSupplementarySchemes(),
│                                         getSupplementaryBudgetLines(schemeCode)
│                                         (reuses MOCK_BUDGET_LINE_ITEMS so
│                                          MOCK_HISTORICAL_DATA lookups work)
│
└── services/
    └── supplementaryBudgetApi.js      ← API contract + mock fallback:
                                          fetchSupplementarySchemes()
                                          fetchSupplementaryBudgetLines(schemeCode)
                                          saveSupplementaryDraft(payload)
                                          submitSupplementaryBudget(payload)
```

No Redux slice is used — all state is local to the page components. This is
appropriate because supplementary budget lines are selected per session and do not
need cross-session persistence at this stage.

---

## 4. Form field specification (Step 2)

### 4.1 System Header (read-only)

These fields are displayed once at the top of the page, not repeated per line.

| Field | Type | Source | Notes |
|---|---|---|---|
| Financial Year | Display | Auto (FY master) | Active financial year |
| Department | Display | Auto (user mapping) | Read-only |
| BCO Name | Display | Auto (logged-in BCO) | Read-only |
| Supplementary Number | Dropdown | UI (1st / 2nd / 3rd) | Required |
| Reference No. | Display | Auto-generated | `SUP/{FY}/{001\|002\|003}` |

### 4.2 HOA Details (per line — read-only, pre-filled from selection)

| Field | Type | Notes |
|---|---|---|
| Demand No | Display | Extracted from budget line |
| Major Head | Display | 4-digit code |
| Sub Major Head | Display | 2-digit code |
| Minor Head | Display | 3-digit code |
| Segment Head | Display | 4-digit code |
| Scheme | Display | Scheme code extracted from budget line |
| Project | Display | "N/A" if not applicable |
| Charged / Voted | Display | Badge: Charged (C) / Voted (V) |
| Object Head | Display | 2-digit code |
| Detail Head | Display | 3-digit code |

### 4.3 Current Year Financial Data (per line — read-only, system auto-populated)

All amounts in ₹ Thousands. Historical values come from `MOCK_HISTORICAL_DATA`
(divide by 1,000 to convert raw rupees to Thousands).

| Field | Source | Calculation |
|---|---|---|
| Previous Supplementary | Supplementary Table | Sum of prior supplementary grants for this line |
| Budget Estimate (CY) | Budget Allocation | `currentYearBE / 1000` |
| Allotment | Budget Distribution | Same as Budget Estimate for mock |
| Actual Expenditure (Till Date) | Treasury Ledger | `actualTillDate / 1000` |
| Remaining Fund | Calculated | `Budget Estimate − Actual Expenditure` |
| Contingency Fund | Contingency Fund Master | 0 in mock |

### 4.4 Supplementary Estimation (per line — creator input)

| Field | Type | Mandatory | Validation |
|---|---|---|---|
| Proposal / Probable Expenditure | Numeric | Y | ≥ 0 |
| Total Requirement | Numeric | Y | ≥ Budget Estimate (CY) |
| Additional Requirement | Display (auto) | — | `Total Requirement − Budget Estimate` |

### 4.5 Saving Mode (per line — optional, conditional)

Enabled by a checkbox. When checked, additional fields are shown:

| Field | Type | Notes |
|---|---|---|
| Saving from Surrender | Dropdown | Valid Demand + Major Head combinations |
| Saving from Re-appropriation | Dropdown | Valid Demand + Major Head combinations |
| Sharing Source of Fund | Dropdown | State Share / Central Share / External Aid / Other |
| Sharing Percentage | Numeric | Total must equal 100 across all sharing heads |
| Sharing Amount | Display (auto) | `Additional Requirement × Sharing % / 100` |

### 4.6 Centre / State Share (per line)

| Field | Type | Notes |
|---|---|---|
| Centre Share (GoI) | Numeric | Central Government contribution in ₹ Thousands |
| State Share | Numeric | State Government contribution in ₹ Thousands |
| Total | Display (auto) | `Centre Share + State Share` |

An inline warning is shown if Total Share ≠ Additional Requirement.

### 4.7 Remarks (per line — mandatory)

| Field | Type | Max | Mandatory |
|---|---|---|---|
| Remarks / Justification | Textarea | 500 chars | Y |

### 4.8 Footer Actions

| Button | Action | Notes |
|---|---|---|
| Save Draft | `saveSupplementaryDraft()` | No workflow; persists form data |
| Submit to BCO Verifier | `submitSupplementaryBudget()` | Validates all lines first |
| Close | `navigate('/supplementary-budget/bco-creator')` | No save |

---

## 5. Validation rules

Validated on Submit (per line):

| Field | Rule |
|---|---|
| Probable Expenditure | Required; must be `≥ 0` |
| Total Requirement | Required; must be `≥ Budget Estimate CY` |
| Remarks | Cannot be blank |

Failed validation:
- Inline error message shown below each field.
- Toast summarises total count of errored lines.
- Card header shows a red "N error(s)" badge.

---

## 6. API contract

| Endpoint | Method | Purpose |
|---|---|---|
| `/api/v1/supplementary-budget/schemes` | GET | Schemes available for supplementary |
| `/api/v1/supplementary-budget/schemes/{schemeCode}/lines` | GET | Budget lines for a scheme |
| `/api/v1/supplementary-budget/draft` | PUT | Save draft |
| `/api/v1/supplementary-budget/submit` | POST | Submit to BCO Verifier |

### Mock fallback

`supplementaryBudgetApi.js` activates mock mode when:
- `VITE_API_BASE_URL` is empty (implicit mock), **or**
- `VITE_USE_SUPPLEMENTARY_MOCK=true` (explicit mock).

When a base URL is configured but the endpoint fails or returns unexpected data,
the service substitutes mock data transparently.

### Draft payload

```ts
{
    suppNumber: "1st" | "2nd" | "3rd";
    lines: Array<{
        lineId: string;
        probableExp: string;
        totalRequirement: string;
        savingMode: boolean;
        savingFromSurrender: string;
        savingFromReappropriation: string;
        sharingSource: string;
        sharingPercentage: string;
        centreShare: string;
        stateShare: string;
        remarks: string;
    }>;
}
```

### Submit payload (extends Draft)

```ts
// Same as draft plus:
{
    fy: string;   // e.g. "2025-26"
    lines: Array<{
        ...draftFields,
        budgetHead: string;   // for audit / reference
    }>;
}
```

### Submit response

```ts
{
    ok: true;
    submittedAt: string;       // ISO timestamp
    referenceNo: string;       // e.g. "SUP-1747123456789"
}
```

---

## 7. Data flow diagram

```
BCOSupplementaryCreator (Step 1)
│
│  fetchSupplementarySchemes()
│    └─ getSupplementarySchemes()
│         └─ getUniqueSchemesFromBudgetLines()   [reuses DDO mock schemes]
│
│  fetchSupplementaryBudgetLines(schemeCode)
│    └─ getSupplementaryBudgetLines(schemeCode)
│         └─ MOCK_BUDGET_LINE_ITEMS.filter(...)
│
│  User checks lines → selectedLinesByScheme: { [schemeCode]: Set<lineId> }
│
│  navigate('/…/estimate', { state: { selectedLines, schemeCount } })
│
▼
BCOSupplementaryEstimate (Step 2)
│
│  location.state.selectedLines → cards rendered per line
│
│  Per card:
│    MOCK_HISTORICAL_DATA.find(h => h.budgetLineItemId === line.id)
│      → budgetEstCY, allotment, actualExp, remainingFund
│
│  User fills: probableExp, totalRequirement, savingMode fields,
│              centreShare, stateShare, remarks
│
│  Auto-calculated: addlRequirement, sharingAmt, totalShare
│
│  Save Draft → saveSupplementaryDraft(payload)
│  Submit     → submitSupplementaryBudget(payload)
│               → toast success + navigate back to Step 1
```

---

## 8. Extending the process

| Requirement | Where to add |
|---|---|
| Real scheme/line data | Replace `getSupplementarySchemes` / `getSupplementaryBudgetLines` with API calls |
| Persist draft across sessions | Add Redux slice or localStorage persistence in `BCOSupplementaryEstimate` |
| Verifier / Approver screens | Add `/supplementary-budget/bco-verifier` and `/supplementary-budget/bco-approver` routes |
| Line-level attachments | Add file upload inside each `BudgetLineCard` |
| Breakup / itemization | Add a breakup dialog similar to `BreakupModal` in DDO estimation |
| Multiple sharing heads | Convert Sharing section to a repeatable row table |
| Validation — sharing % must total 100 | Add cross-line validation in `validate()` |
| Print / PDF export | Add a print stylesheet + export button in the footer |

---

## 9. Handoff checklist for the next developer

1. **Auth scope** — filter schemes and budget lines by the logged-in BCO's assigned scope.
2. **Financial data endpoints** — replace `MOCK_HISTORICAL_DATA` lookups with real calls to the Treasury Ledger / Budget Allocation APIs for live BE, Allotment, and Expenditure figures.
3. **Previous Supplementary** — query the Supplementary Table for the current line to populate the "Previous Supplementary" display field.
4. **Contingency Fund** — connect to Contingency Fund Master for auto-population.
5. **Savings Master dropdowns** — populate Saving from Surrender / Re-appropriation with real demand+major-head combinations from the Savings Master.
6. **Submit workflow** — on success, transition the form to read-only and show the reference number prominently.
7. **Verifier queue** — ensure the submitted payload lands in the BCO Verifier worklist with all field data intact.
8. **Draft persistence** — consider adding localStorage or Redux persistence so in-progress forms survive page refresh.
