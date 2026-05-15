// auditTable.mockdata.js
// ─────────────────────────────────────────────────────────────────
// These arrays simulate the raw JSON your API returns.
// Pass any of these directly as the `entries` prop to AuditTrailTable.
// ─────────────────────────────────────────────────────────────────

// ── No entries yet ───────────────────────────────────────────────
export const MOCK_EMPTY = [];

// ── Clean single pass: no reverts, no field changes ──────────────
export const MOCK_CLEAN = [
  {
    audit_id:         "clean-1",
    actor_username:   "Rajesh Kumar",
    actor_role:       "CREATOR",
    action:           "SUBMITTED",
    remarks:          "Created. Please review the major head details.",
    field_changes:    null,
    action_timestamp: "2026-02-15T09:30:00Z",
  },
  {
    audit_id:         "clean-2",
    actor_username:   "Priya Sharma",
    actor_role:       "VERIFIER",
    action:           "FORWARDED",
    remarks:          "All details verified. Forwarding to approver.",
    field_changes:    null,
    action_timestamp: "2026-02-15T14:00:00Z",
  },
  {
    audit_id:         "clean-3",
    actor_username:   "Suresh Nair",
    actor_role:       "APPROVER",
    action:           "APPROVED",
    remarks:          "All correct. Approved.",
    field_changes:    null,
    action_timestamp: "2026-02-15T16:45:00Z",
  },
];

// ── Multiple reverts + field changes ─────────────────────────────
export const MOCK_MULTI = [
  {
    audit_id:         "multi-1",
    actor_username:   "Rajesh Kumar",
    actor_role:       "CREATOR",
    action:           "SUBMITTED",
    remarks:          "Created. Please review.",
    field_changes:    null,
    action_timestamp: "2026-02-10T09:00:00Z",
  },
  {
    audit_id:         "multi-2",
    actor_username:   "Priya Sharma",
    actor_role:       "VERIFIER",
    action:           "RETURNED",
    remarks:          "Major Head Code format is incorrect. Use 4-digit format only (e.g. 1045).",
    field_changes:    null,
    action_timestamp: "2026-02-10T11:30:00Z",
  },
  {
    audit_id:         "multi-3",
    actor_username:   "Rajesh Kumar",
    actor_role:       "CREATOR",
    action:           "SUBMITTED",
    remarks:          "Corrected the code format as instructed.",
    field_changes:    [
      { field: "Major Head Code", old_value: "1045-A", new_value: "1045" },
    ],
    action_timestamp: "2026-02-11T09:15:00Z",
  },
  {
    audit_id:         "multi-4",
    actor_username:   "Priya Sharma",
    actor_role:       "VERIFIER",
    action:           "RETURNED",
    remarks:          "Hindi nomenclature is still missing. Please fill it before resubmitting.",
    field_changes:    null,
    action_timestamp: "2026-02-11T14:00:00Z",
  },
  {
    audit_id:         "multi-5",
    actor_username:   "Rajesh Kumar",
    actor_role:       "CREATOR",
    action:           "SUBMITTED",
    remarks:          "Added Hindi nomenclature and corrected Sub Sector.",
    field_changes:    [
      { field: "Nomenclature (Hindi)", old_value: null,         new_value: "राजस्व विभाग"          },
      { field: "Sub Sector Name",      old_value: null,         new_value: "Revenue Administration" },
    ],
    action_timestamp: "2026-02-12T08:45:00Z",
  },
  {
    audit_id:         "multi-6",
    actor_username:   "Priya Sharma",
    actor_role:       "VERIFIER",
    action:           "FORWARDED",
    remarks:          "All details now look correct. Forwarding to approver.",
    field_changes:    null,
    action_timestamp: "2026-02-12T11:00:00Z",
  },
  {
    audit_id:         "multi-7",
    actor_username:   "Suresh Nair",
    actor_role:       "APPROVER",
    action:           "RETURNED",
    remarks:          "Active status must be enabled for this Major Head.",
    field_changes:    null,
    action_timestamp: "2026-02-12T15:30:00Z",
  },
  {
    audit_id:         "multi-8",
    actor_username:   "Priya Sharma",
    actor_role:       "VERIFIER",
    action:           "FORWARDED",
    remarks:          "Enabled active status as directed by approver.",
    field_changes:    [
      { field: "Active Status", old_value: "Inactive", new_value: "Active" },
    ],
    action_timestamp: "2026-02-13T10:00:00Z",
  },
  {
    audit_id:         "multi-9",
    actor_username:   "Suresh Nair",
    actor_role:       "APPROVER",
    action:           "APPROVED",
    remarks:          "All details verified and correct. Final approval granted.",
    field_changes:    null,
    action_timestamp: "2026-02-13T14:00:00Z",
  },
];