import apiClient from './apiClient';
import {
    MOCK_BUDGET_LINE_ITEMS,
    getUniqueSchemesFromBudgetLines,
    getAllDDOSubmissions,
} from '@/features/budget-expenditure/data/mockData';
import {
    getAllBCODDOs,
    getBCOAssignedDDOs,
    getBCOCeilingsForScheme,
    getBudgetLinesForScheme,
    getSchemePlanningConfig,
} from '@/features/budget-expenditure/data/bcoCreatorMocks';

const MOCK_LATENCY_MS = 180;

/** @typedef {'pending' | 'accepted' | 'rejected'} BcoDecision */

export const budgetExpenditureBcoPaths = {
    schemes: '/api/v1/budget-expenditure/bco/schemes',
    schemeWorkspace: (schemeCode) =>
        `/api/v1/budget-expenditure/bco/schemes/${encodeURIComponent(schemeCode)}/workspace`,
    saveDraft: '/api/v1/budget-expenditure/bco/consolidation/draft',
    submitToVerifier: '/api/v1/budget-expenditure/bco/consolidation/submit',
};

function delay(ms = MOCK_LATENCY_MS) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

function isExplicitMockEnabled() {
    return import.meta.env.VITE_USE_BUDGET_EXPENDITURE_MOCK === 'true';
}

function isMockMode() {
    const hasBase = Boolean((import.meta.env.VITE_API_BASE_URL || '').trim());
    return isExplicitMockEnabled() || !hasBase;
}

function toSchemeArray(payload) {
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload?.schemes)) return payload.schemes;
    if (Array.isArray(payload?.data)) return payload.data;
    return [];
}

function getSchemeCodeFromLine(line) {
    const m = line?.scheme?.match(/\((\d+)\)/);
    return m ? m[1] : 'UNKNOWN';
}

function buildSubmissionDecision(submission) {
    if (submission.submissionStatus === 'accepted' || submission.acceptedByBCO) return 'accepted';
    if (submission.submissionStatus === 'rejected') return 'rejected';
    return 'pending';
}

function mapRawSubmission(submission) {
    return {
        id: submission.id,
        budgetLineItemId: submission.budgetLineItemId,
        schemeCode: submission.schemeCode,
        ddoCode: submission.ddoCode,
        ddoName: submission.ddoName,
        reviseEstimateCY: Number(submission.reviseEstimateCY || 0),
        budgetEstimateNextYear: Number(submission.budgetEstimateNextYear || 0),
        forwardEstimateY2: Number(submission.forwardEstimateY2 || 0),
        forwardEstimateY3: Number(submission.forwardEstimateY3 || 0),
        hasBreakup: Boolean(submission.hasBreakup),
        submissionSource: submission.submissionSource || 'ddo',
        submissionStatus: submission.submissionStatus || 'submitted',
        acceptedByBCO: Boolean(submission.acceptedByBCO),
        decision: buildSubmissionDecision(submission),
    };
}

async function mockFetchSchemes() {
    await delay();
    return getUniqueSchemesFromBudgetLines();
}

async function mockFetchWorkspace(schemeCode) {
    await delay();
    const budgetLines = getBudgetLinesForScheme(schemeCode).length
        ? getBudgetLinesForScheme(schemeCode)
        : MOCK_BUDGET_LINE_ITEMS.filter((l) => getSchemeCodeFromLine(l) === schemeCode);
    const submissions = getAllDDOSubmissions()
        .filter((s) => s.schemeCode === schemeCode)
        .map(mapRawSubmission);
    return {
        budgetLines,
        submissions,
        assignedDDOs: getBCOAssignedDDOs(schemeCode),
        ceilings: getBCOCeilingsForScheme(schemeCode),
        schemePlanningConfig: getSchemePlanningConfig(schemeCode),
        yearlyCap: getSchemePlanningConfig(schemeCode).yearlyCap || 0,
    };
}

/** Returns all DDOs assigned to this BCO — no scheme context required. */
export async function fetchBcoAllDDOs() {
    if (isMockMode()) {
        await delay();
        return getAllBCODDOs();
    }
    try {
        const { data } = await apiClient.get('/api/v1/budget-expenditure/bco/ddos');
        const ddos = Array.isArray(data) ? data : Array.isArray(data?.ddos) ? data.ddos : null;
        if (!ddos && !isExplicitMockEnabled()) {
            await delay();
            return getAllBCODDOs();
        }
        return ddos || [];
    } catch {
        if (!isExplicitMockEnabled()) return getAllBCODDOs();
        throw new Error('Failed to load BCO DDOs');
    }
}

export async function fetchBcoSchemes() {
    if (isMockMode()) return toSchemeArray(await mockFetchSchemes());
    try {
        const { data } = await apiClient.get(budgetExpenditureBcoPaths.schemes);
        const schemes = toSchemeArray(data);
        if (schemes.length === 0 && !isExplicitMockEnabled()) {
            return toSchemeArray(await mockFetchSchemes());
        }
        return schemes;
    } catch (error) {
        if (!isExplicitMockEnabled()) return toSchemeArray(await mockFetchSchemes());
        throw error;
    }
}

export async function fetchBcoSchemeWorkspace(schemeCode) {
    if (isMockMode()) return mockFetchWorkspace(schemeCode);
    try {
        const { data } = await apiClient.get(budgetExpenditureBcoPaths.schemeWorkspace(schemeCode));
        const hasUsable =
            Array.isArray(data?.budgetLines) && Array.isArray(data?.submissions);
        if (!hasUsable && !isExplicitMockEnabled()) return mockFetchWorkspace(schemeCode);
        return data;
    } catch (error) {
        if (!isExplicitMockEnabled()) return mockFetchWorkspace(schemeCode);
        throw error;
    }
}

export async function saveBcoConsolidationDraft(payload) {
    if (isMockMode()) {
        await delay();
        return { ok: true, savedAt: new Date().toISOString(), ...payload };
    }
    const { data } = await apiClient.put(budgetExpenditureBcoPaths.saveDraft, payload);
    return data;
}

export async function submitBcoConsolidation(payload) {
    if (isMockMode()) {
        await delay();
        return { ok: true, submittedAt: new Date().toISOString(), ...payload };
    }
    const { data } = await apiClient.post(budgetExpenditureBcoPaths.submitToVerifier, payload);
    return data;
}
