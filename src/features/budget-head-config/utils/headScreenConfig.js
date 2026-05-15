/**
 * headScreenConfig.js
 * ─────────────────────────────────────────────────────────────────
 * Factory that creates the integrationConfig object consumed by
 * BudgetHeadScreen.
 *
 * Responsibility: wires together fetch, submit, field overrides,
 * dependent field clearing, and custom validation for each screen.
 *
 * It does NOT know about UI rendering — it only produces a config
 * object that the screen component reads.
 *
 * Usage (in each XxxScreen.jsx):
 *
 *   const integrationConfig = useMemo(() => createHeadScreenConfig({
 *       budgetHeadType,
 *       role,
 *       fetchById:    someService.fetchById,
 *       submitAction: ({ userId, payload }) => someService.submitAction(...),
 *       getFieldOverrides: ({ field, formData }) => { ... },
 *   }), [deps]);
 */

import { WORKFLOW_ACTIONS } from './headAdapters.js';
import { createGenericHeadAdapter } from './genericHeadAdapter.js';

// ─── Default dependency map ───────────────────────────────────────────────────
// When a parent dropdown changes, its dependent dropdowns are cleared.
// Screens can pass their own dependencyMap to override this.

const DEFAULT_DEPENDENCY_MAP = {
    sectorName:        ['subSectorName'],
    majorHeadDropdown: ['subMajorHeadDropdown'],
};

// ─── Helpers ──────────────────────────────────────────────────────────────────

const buildLocalPayload = ({ budgetHeadType, formData, role, remarks, variant }) => ({
    budgetHeadType,
    action: WORKFLOW_ACTIONS[role]?.[variant] || variant.toUpperCase(),
    remarks,
    ...formData,
});

const getDependentFieldUpdates = ({ fieldId, dependencyMap }) =>
    (dependencyMap[fieldId] || []).reduce((acc, depId) => {
        acc[depId] = '';
        return acc;
    }, {});

/**
 * If a field declares `dependsOn` and its parent has no value,
 * auto-disable the field and show a helper prompt.
 */
const getDependencyFieldOverrides = ({ field, formData }) => {
    if (!field.dependsOn || formData[field.dependsOn]) return {};

    const parentLabel = field.dependsOn.replace(/([A-Z])/g, ' $1').trim();
    return {
        disabled:   true,
        helperText: `Select ${parentLabel} first.`,
    };
};

// ─── Factory ──────────────────────────────────────────────────────────────────

export const createHeadScreenConfig = ({
    budgetHeadType,
    role,
    requiresRecordIdForReview = false,
    fetchById    = async (id) => ({ txnDtlId: id }),
    submitAction = async ({ payload }) => payload,
    dependencyMap = DEFAULT_DEPENDENCY_MAP,
    getFieldOverrides,
    getAdditionalFieldUpdates,
    validateField,
}) => {
    const adapter = budgetHeadType ? createGenericHeadAdapter(budgetHeadType) : null;

    return {
        requiresRecordIdForReview,
        fetchById,
        submitAction,

        mapRecordToFormData: adapter
            ? adapter.mapRecordToFormData
            : (record) => record || {},

        buildPayload: adapter
            ? (context) => adapter.buildPayload(context)
            : ({ formData, role: r, remarks, variant }) =>
                buildLocalPayload({ budgetHeadType, formData, role: r, remarks, variant }),

        getAdditionalFieldUpdates: getAdditionalFieldUpdates
            || (({ fieldId }) => getDependentFieldUpdates({ fieldId, dependencyMap })),

        getFieldOverrides: (context) => {
            const depOverrides    = getDependencyFieldOverrides(context);
            const customOverrides = getFieldOverrides?.(context) || {};
            return {
                ...depOverrides,
                ...customOverrides,
                props: {
                    ...(depOverrides.props    || {}),
                    ...(customOverrides.props || {}),
                },
            };
        },

        validateField,
    };
};