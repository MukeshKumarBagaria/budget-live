/**
 * headAdapters.js
 * ─────────────────────────────────────────────────────────────────
 * Pure data-transform utilities shared across the budget-head-config
 * feature. No UI concerns, no API calls, no static option lists.
 *
 * Exports:
 *   WORKFLOW_ACTIONS   — maps role+variant to the API action string
 *   (same strings for create and update; the backend does not use _CREATE / _UPDATE)
 *   normalizeText      — coerces null/undefined to ''
 *   mapActiveFlagToStatus — API activeFlag (0/1) → form value ('active'/'inactive')
 *   mapStatusToActiveFlag — form value → API activeFlag (0/1)
 *   ensureCurrentOption   — guarantees a loaded record's current value
 *                           always appears in a dropdown list even if
 *                           the API list doesn't include it yet
 */

// ─── Workflow action strings sent to the API ──────────────────────────────────
// One action per button (draft / submit / return) — not split by create vs update.
export const WORKFLOW_ACTIONS = {
    creator: {
        draft:  'SAVE_DRAFT',
        submit: 'SUBMIT_VERIFIER',
    },
    verifier: {
        return: 'RETURN_CREATOR',
        submit: 'SUBMIT_APPROVER',
    },
    approver: {
        return: 'RETURN_VERIFIER',
        submit: 'APPROVE',
    },
};

// ─── Text normaliser ──────────────────────────────────────────────────────────
/** Coerces null / undefined to an empty string. */
export const normalizeText = (value) =>
    value == null ? '' : String(value);

// ─── Active flag converters ───────────────────────────────────────────────────
/**
 * Maps the API's numeric/boolean activeFlag to the form's string value.
 *   0 / false / 'inactive'  →  'inactive'
 *   anything else           →  'active'
 */
export const mapActiveFlagToStatus = (activeFlag) => {
    if (activeFlag === 'inactive' || activeFlag === 0 || activeFlag === false) {
        return 'inactive';
    }
    return 'active';
};

/**
 * Maps the form's string value back to the API's numeric activeFlag.
 *   'inactive'  →  0
 *   'active'    →  1
 */
export const mapStatusToActiveFlag = (status) =>
    status === 'inactive' ? 0 : 1;

// ─── Dropdown helper ──────────────────────────────────────────────────────────
/**
 * Ensures that a record's current value always appears in the option list,
 * even when the dropdown list loaded from the API doesn't include it yet
 * (e.g. the record references a value that was created before the current
 * filter window, or the dependent list hasn't loaded yet).
 *
 * If the value is already present, the original list is returned unchanged.
 */
export const ensureCurrentOption = (options, currentValue) => {
    if (!currentValue) return options;

    const alreadyPresent = options.some((opt) => opt.value === currentValue);
    if (alreadyPresent) return options;

    return [{ value: currentValue, label: currentValue }, ...options];
};