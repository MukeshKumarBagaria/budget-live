/**
 * BCO Creator mock data helpers.
 *
 * Centralizes mock generation used by the BCO Creator workspace:
 *  - HoA Master list for "Add New Budget Line"
 *  - BCO ceilings per scheme (Total / Capital / Revenue)
 *  - Scheme planning configuration (outcome / SDG / share / cap)
 *  - DDOs assigned to the BCO and their submission status
 *  - System-based estimate generator (RM_BCO_06, RM_BCO_27..30)
 *  - Major Head -> account nature classification (RM_BCO_25)
 *
 * Everything here is deterministic-by-seed so screens remain stable across reloads.
 */

import {
    MOCK_BUDGET_LINE_ITEMS,
    MOCK_DDO_SUBMISSIONS,
    getDDOList,
} from './mockData';

/** RM_BCO_25 — derive nature from Major Head first digit. */
export function getAccountNatureFromMajorHead(majorHead) {
    const code = String(majorHead || '').trim();
    if (!code) return { nature: 'UNKNOWN', label: 'Unknown', kind: 'unknown' };
    const first = code.charAt(0);
    switch (first) {
        case '0':
        case '1':
            return { nature: 'REVENUE_RECEIPT', label: 'Revenue Receipt', kind: 'revenue' };
        case '2':
        case '3':
            return { nature: 'REVENUE_EXPENDITURE', label: 'Revenue Expenditure', kind: 'revenue' };
        case '4':
            if (code === '4000') return { nature: 'CAPITAL_RECEIPT', label: 'Capital Receipt', kind: 'capital' };
            return { nature: 'CAPITAL_EXPENDITURE', label: 'Capital Expenditure', kind: 'capital' };
        case '5':
            return { nature: 'CAPITAL_EXPENDITURE', label: 'Capital Expenditure', kind: 'capital' };
        case '6':
        case '7':
            return { nature: 'LOAN_HEAD', label: 'Loan Head', kind: 'loan' };
        case '8':
            return { nature: 'PUBLIC_ACCOUNT', label: 'Contingency / Public Account', kind: 'public' };
        default:
            return { nature: 'UNKNOWN', label: 'Unknown', kind: 'unknown' };
    }
}

/** Lightweight HoA Master used by the Add Budget Line dialog. */
export const HOA_MASTER = [
    {
        id: 'HOA-2054-00-095-9999-2304-V-11-001',
        demandNo: '006',
        majorHead: '2054',
        subMajorHead: '00',
        minorHead: '095',
        segmentHead: '9999',
        schemeCode: '2304',
        objectHead: '11',
        detailHead: '001',
        chargedOrVoted: 'V',
        description: 'Treasury — Basic Pay',
        active: true,
    },
    {
        id: 'HOA-4216-01-700-9999-2400-V-53-001',
        demandNo: '006',
        majorHead: '4216',
        subMajorHead: '01',
        minorHead: '700',
        segmentHead: '9999',
        schemeCode: '2400',
        objectHead: '53',
        detailHead: '001',
        chargedOrVoted: 'V',
        description: 'Capital Outlay on Housing',
        active: true,
    },
    {
        id: 'HOA-1601-04-101-9999-2400-V-75-005',
        demandNo: '006',
        majorHead: '1601',
        subMajorHead: '04',
        minorHead: '101',
        segmentHead: '9999',
        schemeCode: '2400',
        objectHead: '75',
        detailHead: '005',
        chargedOrVoted: 'V',
        description: 'Grants-in-aid from Centre (CSS)',
        active: true,
    },
    {
        id: 'HOA-2055-00-101-9999-2350-V-22-005',
        demandNo: '006',
        majorHead: '2055',
        subMajorHead: '00',
        minorHead: '101',
        segmentHead: '9999',
        schemeCode: '2350',
        objectHead: '22',
        detailHead: '005',
        chargedOrVoted: 'V',
        description: 'Police IT Equipment',
        active: true,
    },
    {
        id: 'HOA-5054-01-337-9999-2338-V-53-002',
        demandNo: '006',
        majorHead: '5054',
        subMajorHead: '01',
        minorHead: '337',
        segmentHead: '9999',
        schemeCode: '2338',
        objectHead: '53',
        detailHead: '002',
        chargedOrVoted: 'V',
        description: 'Capital Outlay on Roads and Bridges',
        active: true,
    },
    {
        id: 'HOA-6003-00-101-9999-2380-V-55-001',
        demandNo: '006',
        majorHead: '6003',
        subMajorHead: '00',
        minorHead: '101',
        segmentHead: '9999',
        schemeCode: '2380',
        objectHead: '55',
        detailHead: '001',
        chargedOrVoted: 'V',
        description: 'Internal Debt — Loan Head',
        active: true,
    },
];

/** Returns the HoA master entries that are active and match a scheme/major head text filter. */
export function searchHoAMaster({ schemeCode, query } = {}) {
    const q = String(query || '').toLowerCase().trim();
    return HOA_MASTER.filter((h) => h.active)
        .filter((h) => (schemeCode ? h.schemeCode === schemeCode : true))
        .filter((h) => {
            if (!q) return true;
            return (
                h.majorHead.includes(q) ||
                h.description.toLowerCase().includes(q) ||
                h.objectHead.includes(q) ||
                h.detailHead.includes(q)
            );
        });
}

/** Build budget head string from HoA master entry. */
export function buildBudgetHeadFromHoA(hoa) {
    return [
        hoa.demandNo,
        hoa.majorHead,
        hoa.subMajorHead,
        hoa.minorHead,
        hoa.segmentHead,
        hoa.schemeCode,
        hoa.chargedOrVoted,
        hoa.objectHead,
        hoa.detailHead,
    ].join('-');
}

/** Token amount for newly opened BCO budget lines (RM: ₹1,000 = 1 Thousand). */
export const NEW_BUDGET_LINE_TOKEN_AMOUNT = 1; // in Thousands

/**
 * Scheme planning configuration. Drives conditional UI:
 *  - requiresOutcome — show SC/ST/Women/Child/Youth %
 *  - requiresSDG — show SDG goals tagging
 *  - requiresGeography — show geography %
 *  - requiresSector — show sector picker
 *  - isCentrallySponsored — show State/Centre share form
 *  - segmentCode — '0700' (CSS) or '1500' (Externally Aided) etc.
 *  - yearlyCap — Committee-approved cap for the scheme (RM_BCO_21)
 */
const SCHEME_PLANNING_OVERRIDES = {
    2304: {
        requiresOutcome: true,
        requiresSDG: true,
        requiresGeography: true,
        requiresSector: true,
        isCentrallySponsored: false,
        yearlyCap: 5_00_000, // in Thousands (= ₹50 Cr)
    },
    2305: { requiresOutcome: false, requiresSDG: false, requiresGeography: false, isCentrallySponsored: false, yearlyCap: 2_50_000 },
    2306: { requiresOutcome: false, requiresSDG: false, requiresGeography: false, isCentrallySponsored: false, yearlyCap: 1_50_000 },
    2400: {
        requiresOutcome: true,
        requiresSDG: true,
        requiresGeography: true,
        requiresSector: true,
        isCentrallySponsored: true,
        segmentCode: '0700',
        yearlyCap: 12_00_000,
    },
    2398: {
        requiresOutcome: true,
        requiresSDG: true,
        requiresGeography: true,
        isCentrallySponsored: true,
        segmentCode: '0700',
        yearlyCap: 25_00_000,
    },
    2402: {
        requiresOutcome: true,
        requiresSDG: true,
        requiresGeography: true,
        isCentrallySponsored: true,
        segmentCode: '1500',
        yearlyCap: 18_00_000,
    },
};

export function getSchemePlanningConfig(schemeCode) {
    const fallback = {
        requiresOutcome: false,
        requiresSDG: false,
        requiresGeography: false,
        requiresSector: false,
        isCentrallySponsored: false,
        segmentCode: null,
        yearlyCap: 1_00_000,
    };
    return { ...fallback, ...(SCHEME_PLANNING_OVERRIDES[schemeCode] || {}) };
}

/**
 * BCO-level ceilings (in Thousands).
 * Ceilings are NOT per-line — they are aggregate across the scheme at BCO level.
 */
export function getBCOCeilingsForScheme(schemeCode) {
    const base = Number(schemeCode || '2304') % 7;
    const factor = 1_000_000 + base * 200_000;
    return {
        total: factor,
        capital: Math.round(factor * 0.55),
        revenue: Math.round(factor * 0.45),
    };
}

/**
 * Stable list of DDOs assigned to the BCO. Each DDO has a deterministic submission status
 * for a given scheme so the screen is reproducible.
 */
export function getBCOAssignedDDOs(schemeCode) {
    const base = getDDOList();
    return base.map((ddo, idx) => {
        const submissions = MOCK_DDO_SUBMISSIONS.filter(
            (s) => s.ddoCode === ddo.code && s.schemeCode === schemeCode
        );
        let status;
        if (submissions.length === 0) status = 'not_submitted';
        else if (submissions.every((s) => s.acceptedByBCO)) status = 'accepted';
        else if (submissions.some((s) => s.submissionSource === 'system')) status = 'system_generated';
        else status = 'submitted';
        return {
            code: ddo.code,
            name: ddo.name,
            status,
            submittedCount: submissions.length,
            acceptedCount: submissions.filter((s) => s.acceptedByBCO).length,
            order: idx,
        };
    });
}

/** Synthetic historical baseline used by generate-system-estimate. */
function pseudoHistoryFor(lineId, ddoCode = '') {
    const seed = `${lineId}${ddoCode}`.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    const base = 50 + (seed % 450); // in Thousands
    return {
        prevBE: base,
        prevRE: Math.round(base * 0.95),
        prevActual: Math.round(base * 0.88),
        salaryHead: false,
    };
}

/**
 * Generate a system-based estimate for a budget line (optionally on behalf of a DDO).
 * RM_BCO_06: uses previous BE/RE + standard salary growth (3% — RM_BCO_28).
 */
export function generateSystemEstimateFor({ lineId, ddoCode = null }) {
    const history = pseudoHistoryFor(lineId, ddoCode || '');
    const re = Math.round(history.prevBE * 1.02);
    const be1 = Math.round(history.prevBE * 1.03);
    const be2 = Math.round(be1 * 1.03);
    const be3 = Math.round(be2 * 1.03);
    return {
        re,
        be1,
        be2,
        be3,
        source: 'system',
        remarks: ddoCode
            ? `System-generated estimate for ${ddoCode} based on prior year trend (+3% growth).`
            : 'System-generated BCO-level estimate based on prior year trend.',
        generatedAt: new Date().toISOString(),
    };
}

/** Get the budget lines under a scheme as canonical { id, budgetHead, schemeCode, objectHead, ... }. */
export function getBudgetLinesForScheme(schemeCode) {
    return MOCK_BUDGET_LINE_ITEMS.filter((bl) => {
        const m = bl.scheme.match(/\((\d+)\)/);
        return m ? m[1] === schemeCode : false;
    }).slice(0, 12); // cap for UX
}

/** Determine whether a budget line is Capital or Revenue based on Major Head. */
export function getBudgetLineNature(budgetLine) {
    return getAccountNatureFromMajorHead(budgetLine?.majorHead);
}

/**
 * Returns the BCO's compiled budget data — aggregated across all DDOs whose
 * estimates the BCO has accepted.  One row per (scheme, budget-line) pair.
 *
 * This is what Step 3 (Final Compilation) shows before submitting to the
 * BCO Verifier.  Each row's RE / BE1 / BE2 / BE3 is the SUM of accepted DDO
 * submissions for that exact head of account.
 *
 * For mocking, we use a deterministic 3-DDO contribution model so the same
 * line always shows the same aggregated value.
 */
export function getBcoCompiledData() {
    // Aggregate across MOCK_DDO_SUBMISSIONS — group by budgetLineItemId
    const byLine = {};
    (MOCK_DDO_SUBMISSIONS || []).forEach((s) => {
        // Only treat as "accepted" if the submission has acceptedByBCO flag
        // OR submissionStatus is "accepted" / "submitted" (mock-accepts most by default)
        const accepted = s.acceptedByBCO || s.submissionStatus === 'accepted' || s.submissionStatus === 'submitted';
        if (!accepted) return;
        const key = s.budgetLineItemId;
        if (!byLine[key]) {
            byLine[key] = {
                budgetLineItemId: key,
                schemeCode: s.schemeCode,
                schemeName: s.schemeName,
                ddoCount: 0,
                totalRE: 0,
                totalBE1: 0,
                totalBE2: 0,
                totalBE3: 0,
                contributingDDOs: [],
            };
        }
        byLine[key].ddoCount += 1;
        byLine[key].totalRE += Number(s.reviseEstimateCY || 0);
        byLine[key].totalBE1 += Number(s.budgetEstimateNextYear || 0);
        byLine[key].totalBE2 += Number(s.forwardEstimateY2 || 0);
        byLine[key].totalBE3 += Number(s.forwardEstimateY3 || 0);
        byLine[key].contributingDDOs.push({ code: s.ddoCode, name: s.ddoName });
    });

    // Enrich with budget line + historical metadata
    return Object.values(byLine).map((row, idx) => {
        const line = MOCK_BUDGET_LINE_ITEMS.find((l) => l.id === row.budgetLineItemId) || {};
        return {
            srNo: String(idx + 1),
            lineId: row.budgetLineItemId,
            budgetHead: line.budgetHead,
            schemeCode: row.schemeCode,
            schemeName: row.schemeName || line.scheme,
            schemeNomenclature: line.schemeNomenclature,
            demandNo: line.demandNo,
            majorHead: line.majorHead,
            subMajorHead: line.subMajorHead,
            minorHead: line.minorHead,
            segmentHead: line.segmentHead,
            objectHead: line.objectHead,
            detailHead: line.detailHead,
            chargedOrVoted: line.chargedOrVoted,
            ddoCount: row.ddoCount,
            contributingDDOs: row.contributingDDOs,
            totalRE: row.totalRE,
            totalBE1: row.totalBE1,
            totalBE2: row.totalBE2,
            totalBE3: row.totalBE3,
        };
    }).sort((a, b) => {
        if (a.schemeCode !== b.schemeCode) return String(a.schemeCode).localeCompare(String(b.schemeCode));
        return String(a.budgetHead).localeCompare(String(b.budgetHead));
    });
}

/**
 * Returns all DDOs assigned to this BCO, without any scheme context.
 * Used on the Step 1 DDO list so no scheme selection is needed upfront.
 *
 * submissionStatus is binary at the DDO-list level:
 *   - 'submitted' — DDO has filed their estimates
 *   - 'pending'   — DDO has not submitted yet
 *
 * (Per-submission review status — accepted / pending / system_generated —
 *  is tracked separately on the Step 2 review screen, not here.)
 */
const STATUS_CYCLE = ['submitted', 'submitted', 'pending', 'pending', 'pending'];

export function getAllBCODDOs() {
    return getDDOList().map((ddo, idx) => ({
        code: ddo.code,
        name: ddo.name,
        submissionStatus: STATUS_CYCLE[idx % STATUS_CYCLE.length],
    }));
}
