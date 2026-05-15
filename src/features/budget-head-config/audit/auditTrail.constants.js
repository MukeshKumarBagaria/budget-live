import { colors } from "../../../utils/theme";

// ─────────────────────────────────────────────────────────────────
// ACTION CONFIG
// ─────────────────────────────────────────────────────────────────
export const ACTION_CONFIG = {
    SUBMITTED: {
        label:       "Submitted",
        pillBg:      colors.blue[25],
        pillText:    colors.blue[700],
        pillBorder:  colors.blue[100],
        accentColor: colors.blue[400],
    },
    FORWARDED: {
        label:       "Forwarded",
        pillBg:      colors.green[50],
        pillText:    colors.green[500],
        pillBorder:  colors.green[100],
        accentColor: colors.green.base,
    },
    APPROVED: {
        label:       "Approved",
        pillBg:      colors.green[50],
        pillText:    colors.green[500],
        pillBorder:  colors.green[100],
        accentColor: colors.green.base,
    },
    RETURNED: {
        label:       "Returned",
        pillBg:      colors.red[50],
        pillText:    colors.red[500],
        pillBorder:  colors.red[100],
        accentColor: colors.red.base,
    },
    DRAFT: {
        label:       "Draft",
        pillBg:      colors.grey[50],
        pillText:    colors.grey[500],
        pillBorder:  colors.grey[200],
        accentColor: colors.grey[300],
    },
    // ── Extra action strings coming from the new API ──────────────
    CREATED: {
        label:       "Created",
        pillBg:      colors.blue[25],
        pillText:    colors.blue[700],
        pillBorder:  colors.blue[100],
        accentColor: colors.blue[400],
    },
    VERIFIED: {
        label:       "Verified",
        pillBg:      colors.green[50],
        pillText:    colors.green[500],
        pillBorder:  colors.green[100],
        accentColor: colors.green.base,
    },
    RETURNED: {
        label:       "Returned",
        pillBg:      colors.red[50],
        pillText:    colors.red[500],
        pillBorder:  colors.red[100],
        accentColor: colors.red.base,
    },
    REJECTED: {
        label:       "Rejected",
        pillBg:      colors.red[50],
        pillText:    colors.red[500],
        pillBorder:  colors.red[100],
        accentColor: colors.red.base,
    },
    UPDATED: {
        label:       "Updated",
        pillBg:      colors.yellow[50],
        pillText:    colors.yellow[800],
        pillBorder:  colors.yellow[100],
        accentColor: colors.yellow[500],
    },
};

// ─────────────────────────────────────────────────────────────────
// ROLE CONFIG
// ─────────────────────────────────────────────────────────────────
export const ROLE_CONFIG = {
    CREATOR: {
        label:      "Creator",
        avatarBg:   colors.blue[25],
        avatarText: colors.blue[700],
    },
    VERIFIER: {
        label:      "Verifier",
        avatarBg:   colors.yellow[50],
        avatarText: colors.yellow[800],
    },
    APPROVER: {
        label:      "Approver",
        avatarBg:   colors.green[50],
        avatarText: colors.green[500],
    },
};

// ─────────────────────────────────────────────────────────────────
// FIELD LABEL MAP
// Maps raw API field names → human-readable labels shown in diff table
// ─────────────────────────────────────────────────────────────────
export const FIELD_LABEL_MAP = {
    // Common across all head types
    headNo:           "Head No",
    nomenclature:     "Nomenclature (English)",
    nomenclatureHin:  "Nomenclature (Hindi)",
    activeFlag:       "Active Status",
    activeStatus:     "Active Status",
    creatorRemarks:   "Creator Remarks",
    verifierRemarks:  "Verifier Remarks",
    approverRemarks:  "Approver Remarks",
    // Demand Master
    demandType:       "Demand Type",
    bookNo:           "Book Number",
    // Major Head
    sectorCode:       "Sector",
    subsectorCode:    "Sub Sector",
    // Sub Major / Minor Head
    majorHead:        "Major Head",
    subMajorHead:     "Sub Major Head",
    // Detail Head
    objectHead:       "Object Head",
    // Segment / Book Number
    segmentCode:      "Segment Code",
    bookNoCode:       "Book Number Code",
    sourceOfFund:     "Source of Fund",
    targetCategory:   "Target Category",
};

export const getFieldLabel = (field) =>
    FIELD_LABEL_MAP[field] || field;

/** Human-readable values for active flag in audit diffs (API may send 0/1, active/inactive, etc.). */
export const formatActiveStatusAuditValue = (value) => {
    if (value == null || value === "") return null;
    const s = String(value).trim().toLowerCase();
    if (s === "0" || s === "false" || s === "inactive" || s === "no") return "Inactive";
    if (s === "1" || s === "true" || s === "active" || s === "yes") return "Active";
    return String(value);
};

const isActiveStatusFieldKey = (key) =>
    key === "activeFlag" || key === "activeStatus";

// ─────────────────────────────────────────────────────────────────
// FIELDS THAT BELONG TO EACH HEAD TYPE
// Used to filter out irrelevant null-null rows from the global valueset
// ─────────────────────────────────────────────────────────────────
const COMMON_AUDIT_FIELDS = [
    "headNo",
    "nomenclature",
    "nomenclatureHin",
    "activeFlag",
    "activeStatus",
    "creatorRemarks",
    "verifierRemarks",
    "approverRemarks",
];

export const HEAD_TYPE_FIELDS = {
    demandMaster:  [...COMMON_AUDIT_FIELDS, "demandType", "bookNo"],
    majorHead:     [...COMMON_AUDIT_FIELDS, "sectorCode", "subsectorCode"],
    subMajorHead:  [...COMMON_AUDIT_FIELDS, "majorHead"],
    minorHead:     [...COMMON_AUDIT_FIELDS, "majorHead", "subMajorHead"],
    objectHead:    [...COMMON_AUDIT_FIELDS],
    detailHead:    [...COMMON_AUDIT_FIELDS, "objectHead"],
    bookNo:        [...COMMON_AUDIT_FIELDS, "bookNoCode"],
    segmentHead:   [...COMMON_AUDIT_FIELDS, "segmentCode", "sourceOfFund", "targetCategory"],
};

/**
 * Filter changes array to only include fields relevant to this head type.
 *
 * Rows are excluded when:
 *   1. The field is not in the allowed list for this head type
 *   2. Both oldValue and newValue are null / empty string (nothing changed)
 *   3. oldValue and newValue are identical (backend sent duplicate data)
 */
export const filterChangesForHeadType = (changes, budgetHeadType) => {
    if (!Array.isArray(changes)) return [];
    const allowed = HEAD_TYPE_FIELDS[budgetHeadType] || COMMON_AUDIT_FIELDS;

    // Normalise a value to a trimmed string for comparison
    const normalize = (v) => (v == null ? "" : String(v).trim());

    return changes.filter((c) => {
        // Must be a relevant field for this head type
        if (!allowed.includes(c.field)) return false;

        const oldVal = normalize(c.oldValue);
        const newVal = normalize(c.newValue);

        // Skip rows where both values are empty / null
        if (oldVal === "" && newVal === "") return false;

        // Skip rows where old and new are exactly the same (backend duplicate)
        if (oldVal === newVal) return false;

        return true;
    });
};

// ─────────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────────

/** "Rajesh Kumar" → "RK" */
export function getInitials(name) {
    if (!name || typeof name !== "string") return "?";
    return name
        .trim()
        .split(/\s+/)
        .map((w) => w[0] || "")
        .join("")
        .slice(0, 2)
        .toUpperCase();
}

/** ISO string → "15 Feb 2026, 09:30 AM" */
export function formatTimestamp(ts) {
    if (!ts) return "—";
    const d = new Date(ts);
    if (isNaN(d.getTime())) return String(ts);
    return d.toLocaleString("en-IN", {
        day:    "2-digit",
        month:  "short",
        year:   "numeric",
        hour:   "2-digit",
        minute: "2-digit",
        hour12: true,
    });
}

// ─────────────────────────────────────────────────────────────────
// NORMALIZE ENTRY
// Accepts the NEW API shape:
//   { actorName, role, action, timestamp, remarks, changes: [{field, oldValue, newValue}] }
// AND also the old snake_case shape for backwards compatibility.
// Returns a consistent internal shape for AuditTrailTable.
// ─────────────────────────────────────────────────────────────────
export function normalizeEntry(raw, index, budgetHeadType) {
    // ── New API shape ─────────────────────────────────────────────
    const isNewShape = raw.actorName !== undefined || raw.changes !== undefined;

    if (isNewShape) {
        const rawChanges = raw.changes ?? [];
        const filteredChanges = filterChangesForHeadType(rawChanges, budgetHeadType);

        // 1. Determine the Role first
        const actorRole = (raw.role ?? "CREATOR").toUpperCase();
        
        // 2. Apply your specific logic: 
        // If Role is CREATOR and action is FORWARDED, change to SUBMITTED
        let action = (raw.action ?? "DRAFT").toUpperCase();
        if (actorRole === "CREATOR" && action === "FORWARDED") {
            action = "SUBMITTED";
        }

        // Map { field, oldValue, newValue } → { field, old_value, new_value }
        const fieldChanges = filteredChanges.length > 0
            ? filteredChanges.map((c) => {
                const label = getFieldLabel(c.field);
                const isActive = isActiveStatusFieldKey(c.field) || label === "Active Status";
                const toDisplay = (v) => {
                    if (v == null) return null;
                    if (isActive) return formatActiveStatusAuditValue(v) ?? String(v);
                    return String(v);
                };
                return {
                    field:     label,
                    old_value: toDisplay(c.oldValue),
                    new_value: toDisplay(c.newValue),
                };
            })
            : null;

        return {
            auditId:         `entry-${index}`,
            actorUsername:   raw.actorName ?? "Unknown",
            actorRole, // using the variable defined above
            action,    // using the variable defined above
            remarks:         raw.remarks ?? null,
            fieldChanges,
            actionTimestamp: raw.timestamp ?? "",
        };
    }

    // ── Legacy snake_case shape (Optional: Apply same logic here if needed) ──
    const legacyRole = (raw.actor_role ?? raw.actorRole ?? raw.role ?? "CREATOR").toUpperCase();
    let legacyAction = (raw.action ?? "DRAFT").toUpperCase();
    
    if (legacyRole === "CREATOR" && legacyAction === "FORWARDED") {
        legacyAction = "SUBMITTED";
    }

    return {
        auditId:
            raw.audit_id ?? raw.auditId ?? raw.id ?? `row-${index}`,
        actorUsername:
            raw.actor_username ?? raw.actorUsername ?? raw.username ?? "Unknown",
        actorRole: legacyRole,
        action: legacyAction,
        remarks:
            raw.remarks ?? null,
        fieldChanges:
            raw.field_changes ?? raw.fieldChanges ?? null,
        actionTimestamp:
            raw.action_timestamp ?? raw.actionTimestamp ?? raw.timestamp ?? "",
    };
}