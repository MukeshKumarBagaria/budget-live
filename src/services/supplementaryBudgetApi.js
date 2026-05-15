import apiClient from './apiClient';
import {
    getSupplementaryBudgetLines,
    getSupplementarySchemes,
} from '@/features/supplementary-budget/data/supplementaryBudgetMocks';

const MOCK_LATENCY_MS = 180;

function delay(ms = MOCK_LATENCY_MS) {
    return new Promise((res) => setTimeout(res, ms));
}

function isMockMode() {
    const hasBase = Boolean((import.meta.env.VITE_API_BASE_URL || '').trim());
    return import.meta.env.VITE_USE_SUPPLEMENTARY_MOCK === 'true' || !hasBase;
}

export async function fetchSupplementarySchemes() {
    if (isMockMode()) {
        await delay();
        return getSupplementarySchemes();
    }
    try {
        const { data } = await apiClient.get('/api/v1/supplementary-budget/schemes');
        return Array.isArray(data) ? data : Array.isArray(data?.schemes) ? data.schemes : getSupplementarySchemes();
    } catch {
        return getSupplementarySchemes();
    }
}

export async function fetchSupplementaryBudgetLines(schemeCode) {
    if (isMockMode()) {
        await delay();
        return getSupplementaryBudgetLines(schemeCode);
    }
    try {
        const { data } = await apiClient.get(
            `/api/v1/supplementary-budget/schemes/${encodeURIComponent(schemeCode)}/lines`
        );
        return Array.isArray(data) ? data : Array.isArray(data?.lines) ? data.lines : getSupplementaryBudgetLines(schemeCode);
    } catch {
        return getSupplementaryBudgetLines(schemeCode);
    }
}

export async function saveSupplementaryDraft(payload) {
    if (isMockMode()) {
        await delay();
        return { ok: true, savedAt: new Date().toISOString() };
    }
    const { data } = await apiClient.put('/api/v1/supplementary-budget/draft', payload);
    return data;
}

export async function submitSupplementaryBudget(payload) {
    if (isMockMode()) {
        await delay(300);
        return { ok: true, submittedAt: new Date().toISOString(), referenceNo: `SUP-${Date.now()}` };
    }
    const { data } = await apiClient.post('/api/v1/supplementary-budget/submit', payload);
    return data;
}
