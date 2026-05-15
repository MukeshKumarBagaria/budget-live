# Budget Expenditure

Self-contained feature module for the **Budget Expenditure Estimation** screen
(DDO Creator / Verifier / Approver and BCO Creator roles).

## Layout

```
budget-expenditure/
├── components/
│   ├── primitives/   shadcn/ui primitives (Button, Input, Dialog, …) used
│   │                 only by this feature so the rest of the project keeps
│   │                 using its Material-UI primitives in `components/ui/`.
│   ├── shared/       Reusable widgets (StatusBadge, RemarksSection, asset
│   │                 forms, …) used across the role-specific dashboards.
│   ├── grid/         The two main canvases:
│   │                   • `SmartBudgetGrid` – card view
│   │                   • `TableBudgetGrid` – table view
│   │                 Plus their satellite modals & popovers.
│   ├── ddo/          DDO Creator / Verifier / Approver dashboards and the
│   │                 detailed `EstimationForm`.
│   └── bco/          The Budget Controlling Officer consolidation dashboard.
├── data/             Mock data + helpers (replace with API calls when wiring
│                     to the backend).
├── index.js          Public API – pages should import from here only.
└── README.md
```

## Routing

Wired in `src/App.jsx`:

| Path                                          | Role     | Component                      |
| --------------------------------------------- | -------- | ------------------------------ |
| `/budget-expenditure/create` / `/ddo-creator` | creator  | `CreateBudgetExpenditure`      |
| `/budget-expenditure/verify` / `/ddo-verifier`| verifier | `VerifyBudgetExpenditure`      |
| `/budget-expenditure/approve` / `/ddo-approver`| approver| `ApproveBudgetExpenditure`     |
| `/budget-expenditure/bco-creator`             | creator  | `BCOCreatorBudgetExpenditure`  |

The page wrappers live in `src/pages/processes/BudgetExpenditure/`.

## Dependencies

This feature pulls in:

- `lucide-react` – icons
- `recharts` – sparkline & trend charts
- `@radix-ui/react-{popover,select,checkbox,dialog,label,slot}` – primitives
- `class-variance-authority`, `clsx`, `tailwind-merge` – Tailwind utility helpers
- `sonner` – toasts (already present)

## Re-running the port

If the prototype is updated, the entire feature can be regenerated:

```bash
node scripts/restructure-budget-expenditure.mjs
```

The script reads from `../../prototype/src`, strips TypeScript, rewrites
Next.js APIs, and writes a fresh copy under `src/features/budget-expenditure/`.
