/**
 * Supplementary Budget — mock data helpers.
 *
 * Reuses the same schemes and budget lines as the DDO budget expenditure process
 * so that MOCK_HISTORICAL_DATA lookups still work by budget line id.
 */

import {
    MOCK_BUDGET_LINE_ITEMS,
    getUniqueSchemesFromBudgetLines,
} from '@/features/budget-expenditure/data/mockData';

/** All schemes available for supplementary budget. */
export function getSupplementarySchemes() {
    return getUniqueSchemesFromBudgetLines();
}

/**
 * Budget lines available under a scheme for supplementary estimation.
 * Returns the same line items as the DDO screen so srNo, budgetHead,
 * objectHead, detailHead, MOCK_HISTORICAL_DATA lookups all match.
 */
export function getSupplementaryBudgetLines(schemeCode) {
    return MOCK_BUDGET_LINE_ITEMS.filter((line) => {
        const m = line.scheme?.match(/\((\d+)\)/);
        return m ? m[1] === schemeCode : false;
    });
}
