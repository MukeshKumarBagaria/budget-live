import apiClient from './apiClient';
import {
    MOCK_BUDGET_LINE_ITEMS,
    MOCK_ESTIMATIONS,
    getUniqueSchemesFromBudgetLines,
} from '@/features/budget-expenditure/data/mockData';

const MOCK_LATENCY_MS = 180;

function delay(ms = MOCK_LATENCY_MS) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

/**
 * When VITE_API_BASE_URL is set and VITE_USE_BUDGET_EXPENDITURE_MOCK is not 'true',
 * HTTP calls are used. Otherwise mock data is returned (default for local dev).
 */
export function isBudgetExpenditureMockMode() {
    const explicitMock = import.meta.env.VITE_USE_BUDGET_EXPENDITURE_MOCK === 'true';
    const hasBase = Boolean((import.meta.env.VITE_API_BASE_URL || '').trim());
    if (explicitMock) return true;
    return !hasBase;
}

function isExplicitMockEnabled() {
    return import.meta.env.VITE_USE_BUDGET_EXPENDITURE_MOCK === 'true';
}

/** @typedef {'creator' | 'verifier' | 'approver'} DdoWorkspaceRole */

export const budgetExpenditureDdoPaths = {
    schemes: '/api/v1/budget-expenditure/ddo/schemes',
    schemeWorkspace: (schemeCode) =>
        `/api/v1/budget-expenditure/ddo/schemes/${encodeURIComponent(schemeCode)}/workspace`,
    saveLineDraft: (budgetLineItemId) =>
        `/api/v1/budget-expenditure/ddo/estimations/${encodeURIComponent(budgetLineItemId)}/draft`,
    submitScheme: (schemeCode) =>
        `/api/v1/budget-expenditure/ddo/schemes/${encodeURIComponent(schemeCode)}/submit`,
};

/**
 * @param {typeof MOCK_BUDGET_LINE_ITEMS[number]} line
 * @returns {object}
 */
export function buildDefaultEstimationForLine(line) {
    const existing = MOCK_ESTIMATIONS.find((e) => e.budgetLineItemId === line.id);
    if (existing) return { ...existing };
    return {
        id: `TEMP_${line.id}`,
        budgetLineItemId: line.id,
        status: 'draft',
        currentLevel: 'ddo_creator',
        reviseEstimateCY: 0,
        budgetEstimateNextYear: 0,
        forwardEstimateY2: 0,
        forwardEstimateY3: 0,
        percentageDeviation: 0,
        creatorRemarks: '',
        remarks: '',
        createdBy: 'CURRENT_USER',
        createdAt: new Date().toISOString(),
        exceedsCeiling: false,
    };
}

function filterLinesByScheme(schemeCode) {
    return MOCK_BUDGET_LINE_ITEMS.filter((item) => {
        const match = item.scheme.match(/\((\d+)\)/);
        return (match ? match[1] : 'UNKNOWN') === schemeCode;
    });
}

/**
 * Verifier / approver workspaces load the same budget lines but estimations must reflect
 * values the DDO creator submitted (plus workflow status for the current role).
 *
 * @param {object} line
 * @param {DdoWorkspaceRole} role
 */
export function buildEstimationFromCreatorSubmission(line, role) {
    const fromMock = MOCK_ESTIMATIONS.find((e) => e.budgetLineItemId === line.id);
    const exp = line.expenditure ?? 0;
    const be = line.budgetEstimate ?? 0;
    const reviseEstimateCY =
        fromMock?.reviseEstimateCY ?? Math.max(1, Math.round(exp * 0.08 + be * 0.002));
    const budgetEstimateNextYear =
        fromMock?.budgetEstimateNextYear ?? Math.round(be * 1.03 + reviseEstimateCY * 0.01);
    const forwardEstimateY2 =
        fromMock?.forwardEstimateY2 ?? Math.round(budgetEstimateNextYear * 1.04);
    const forwardEstimateY3 =
        fromMock?.forwardEstimateY3 ?? Math.round(forwardEstimateY2 * 1.03);

    const submittedAt = fromMock?.submittedAt ?? new Date(Date.now() - 86400000 * 3).toISOString();
    const base = {
        id: fromMock?.id ?? `EST_${line.id}`,
        budgetLineItemId: line.id,
        reviseEstimateCY,
        budgetEstimateNextYear,
        forwardEstimateY2,
        forwardEstimateY3,
        percentageDeviation:
            fromMock?.percentageDeviation ??
            (be > 0 ? Math.round(((budgetEstimateNextYear - be) / be) * 1000) / 10 : 0),
        creatorRemarks:
            fromMock?.creatorRemarks ||
            'Figures submitted by DDO Creator (mock). Replace with API payload.',
        remarks: fromMock?.remarks ?? '',
        createdBy: fromMock?.createdBy ?? 'DDO_CREATOR',
        createdAt: fromMock?.createdAt ?? submittedAt,
        submittedAt,
        exceedsCeiling: fromMock?.exceedsCeiling ?? false,
        outcomeCategory: fromMock?.outcomeCategory,
        sdgGoal: fromMock?.sdgGoal,
        sdgTarget: fromMock?.sdgTarget,
        genderTag: fromMock?.genderTag,
        scstTag: fromMock?.scstTag,
        geographyTag: fromMock?.geographyTag,
    };

    if (role === 'verifier') {
        const vMock = fromMock?.currentLevel?.startsWith('ddo') && fromMock.status !== 'draft'
            ? fromMock
            : null;
        return {
            ...base,
            status: vMock?.status === 'under_verification' ? vMock.status : 'under_verification',
            currentLevel: 'ddo_verifier',
            verifierRemarks: vMock?.verifierRemarks ?? '',
        };
    }

    if (role === 'approver') {
        const aMock =
            fromMock?.currentLevel === 'ddo_approver' ||
            fromMock?.status === 'under_approval' ||
            fromMock?.status === 'under_verification'
                ? fromMock
                : null;
        return {
            ...base,
            status: aMock?.status === 'under_approval' ? aMock.status : 'under_approval',
            currentLevel: 'ddo_approver',
            verifierRemarks:
                aMock?.verifierRemarks ||
                'Verified by DDO Verifier (mock). Values match creator submission.',
            approverRemarks: aMock?.approverRemarks ?? '',
        };
    }

    return buildDefaultEstimationForLine(line);
}

async function mockFetchSchemes() {
    await delay();
    return getUniqueSchemesFromBudgetLines();
}

function toSchemeArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.schemes)) return payload.schemes;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
}

/**
 * @param {string} schemeCode
 * @param {DdoWorkspaceRole} role
 */
async function mockFetchWorkspace(schemeCode, role) {
    await delay();
    const lines = filterLinesByScheme(schemeCode);
    const estimations =
        role === 'creator'
            ? lines.map(buildDefaultEstimationForLine)
            : lines.map((line) => buildEstimationFromCreatorSubmission(line, role));
    return { budgetLines: lines, estimations };
}

async function mockSaveDraft(budgetLineItemId, payload) {
    await delay();
    return { budgetLineItemId, saved: true, savedAt: new Date().toISOString(), ...payload };
}

/**
 * @param {string} schemeCode
 * @param {object} body
 * @param {DdoWorkspaceRole} workspaceRole
 */
async function mockSubmitScheme(schemeCode, body, workspaceRole) {
    await delay();
    return {
        schemeCode,
        workspaceRole,
        submittedCount: body?.estimationIds?.length ?? 0,
        submittedAt: new Date().toISOString(),
    };
}

// --- Public API ---

export async function fetchDdoSchemes() {
    if (isBudgetExpenditureMockMode()) {
        return toSchemeArray(await mockFetchSchemes());
    }
    try {
        const { data } = await apiClient.get(budgetExpenditureDdoPaths.schemes);
        const schemes = toSchemeArray(data);
        // During transition, if API shape is incomplete/empty, keep UI usable with mock.
        if (schemes.length === 0 && !isExplicitMockEnabled()) {
            return toSchemeArray(await mockFetchSchemes());
        }
        return schemes;
    } catch (error) {
        if (!isExplicitMockEnabled()) {
            return toSchemeArray(await mockFetchSchemes());
        }
        throw error;
    }
}

/**
 * @param {string} schemeCode
 * @param {DdoWorkspaceRole} [role='creator'] — `verifier` / `approver` return creator-submitted estimations for that stage
 * @returns {Promise<{ budgetLines: object[], estimations: object[] }>}
 */
export async function fetchDdoSchemeWorkspace(schemeCode, role = 'creator') {
    if (isBudgetExpenditureMockMode()) {
        return mockFetchWorkspace(schemeCode, role);
    }
    try {
        const { data } = await apiClient.get(budgetExpenditureDdoPaths.schemeWorkspace(schemeCode), {
            params: { role },
        });
        const hasUsableData =
            Array.isArray(data?.budgetLines) && Array.isArray(data?.estimations);
        if (!hasUsableData && !isExplicitMockEnabled()) {
            return mockFetchWorkspace(schemeCode, role);
        }
        return data;
    } catch (error) {
        if (!isExplicitMockEnabled()) {
            return mockFetchWorkspace(schemeCode, role);
        }
        throw error;
    }
}

/**
 * @param {string} budgetLineItemId
 * @param {Record<string, unknown>} payload
 */
export async function saveDdoEstimationDraft(budgetLineItemId, payload) {
    if (isBudgetExpenditureMockMode()) {
        return mockSaveDraft(budgetLineItemId, payload);
    }
    const { data } = await apiClient.put(
        budgetExpenditureDdoPaths.saveLineDraft(budgetLineItemId),
        payload
    );
    return data;
}

/**
 * @param {string} schemeCode
 * @param {{ estimationIds: string[], estimations?: object[] }} body
 * @param {DdoWorkspaceRole} [workspaceRole='creator']
 */
export async function submitDdoSchemeEstimations(schemeCode, body, workspaceRole = 'creator') {
    if (isBudgetExpenditureMockMode()) {
        return mockSubmitScheme(schemeCode, body, workspaceRole);
    }
    const { data } = await apiClient.post(
        budgetExpenditureDdoPaths.submitScheme(schemeCode),
        { ...body, workspaceRole }
    );
    return data;
}
