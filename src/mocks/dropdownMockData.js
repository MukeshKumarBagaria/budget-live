/**
 * dropdownMockData.js
 * src/services/dropdownMockData.js
 * ─────────────────────────────────────────────────────────────────
 * Fallback option lists used when the API call fails or times out.
 * These are extracted from the static data that previously lived
 * in headConfig.js and headAdapters.js so they stay in one place.
 *
 * Sub-sector and Sub-major fallbacks are keyed by their parent code
 * so the dependent-dropdown logic can still filter them correctly.
 */

// ─── Sector ───────────────────────────────────────────────────────────────────
export const FALLBACK_SECTOR = [
    { value: '1', label: '1 - General Services' },
    { value: '2', label: '2 - Social Services' },
    { value: '3', label: '3 - Economic Services' },
    { value: '4', label: '4 - Grants & Contributions' },
    { value: '5', label: '5 - Loans & Advances' },
    { value: '6', label: '6 - Public Debt' },
];

// ─── Sub Sector (keyed by sector code) ───────────────────────────────────────
export const FALLBACK_SUBSECTOR_MAP = {
    1: [
        { value: '11', label: '11 - Organs of State' },
        { value: '12', label: '12 - Fiscal Services' },
        { value: '13', label: '13 - Interest Payments' },
        { value: '14', label: '14 - Administrative Services' },
        { value: '15', label: '15 - Pension and General Insurance' },
    ],
    2: [
        { value: '21', label: '21 - Education' },
        { value: '22', label: '22 - Health and Family Welfare' },
        { value: '23', label: '23 - Water Supply and Sanitation' },
        { value: '24', label: '24 - Housing' },
        { value: '25', label: '25 - Urban Development' },
    ],
    3: [
        { value: '31', label: '31 - Agriculture' },
        { value: '32', label: '32 - Rural Development' },
        { value: '33', label: '33 - Irrigation' },
        { value: '34', label: '34 - Power' },
        { value: '35', label: '35 - Industry and Minerals' },
    ],
    4: [
        { value: '41', label: '41 - Grants to Local Bodies' },
        { value: '42', label: '42 - Grants to Institutions' },
    ],
    5: [
        { value: '51', label: '51 - Loans for Social Services' },
        { value: '52', label: '52 - Loans for Economic Services' },
    ],
    6: [
        { value: '61', label: '61 - Internal Debt' },
        { value: '62', label: '62 - Loans and Advances from Centre' },
    ],
};

/** Returns flat fallback sub-sector list for the given sectorCode (or all if none). */
export const getFallbackSubSector = (sectorCode) => {
    if (sectorCode && FALLBACK_SUBSECTOR_MAP[sectorCode]) {
        return FALLBACK_SUBSECTOR_MAP[sectorCode];
    }
    // Return everything flat if no parent filter
    return Object.values(FALLBACK_SUBSECTOR_MAP).flat();
};

// ─── Major Head ───────────────────────────────────────────────────────────────
export const FALLBACK_MAJOR_HEAD = [
    { value: '1234', label: '1234 - Major Head 1' },
    { value: '2243', label: '2243 - Major Head 2' },
    { value: '3354', label: '3354 - Major Head 3' },
];

// ─── Sub Major Head (keyed by major head code) ────────────────────────────────
export const FALLBACK_SUBMAJOR_MAP = {
    1234: [
        { value: '21', label: '21 - General Education' },
        { value: '22', label: '22 - Technical Education' },
    ],
    2243: [
        { value: '23', label: '23 - Sports & Youth Services' },
        { value: '24', label: '24 - Art & Culture' },
    ],
    3354: [
        { value: '25', label: '25 - Medical & Public Health' },
        { value: '26', label: '26 - Family Welfare' },
    ],
};

/** Returns flat fallback sub-major list for the given majorCode (or all if none). */
export const getFallbackSubMajor = (majorCode) => {
    if (majorCode && FALLBACK_SUBMAJOR_MAP[majorCode]) {
        return FALLBACK_SUBMAJOR_MAP[majorCode];
    }
    return Object.values(FALLBACK_SUBMAJOR_MAP).flat();
};

// ─── Object Head ──────────────────────────────────────────────────────────────
export const FALLBACK_OBJECT_HEAD = [
    { value: '21', label: '21 - Salaries' },
    { value: '22', label: '22 - Wages' },
    { value: '23', label: '23 - Dearness Allowance' },
    { value: '24', label: '24 - Overtime Allowance' },
    { value: '25', label: '25 - Medical Treatment' },
    { value: '26', label: '26 - Office Expenses' },
    { value: '27', label: '27 - Professional Services' },
    { value: '28', label: '28 - Materials & Supplies' },
    { value: '29', label: '29 - Grants-in-Aid' },
    { value: '30', label: '30 - Suspense' },
    { value: '31', label: '31 - Investment' },
    { value: '32', label: '32 - Loans & Advances' },
    { value: '33', label: '33 - Major Works' },
    { value: '34', label: '34 - Minor Works' },
    { value: '35', label: '35 - Machinery & Equipment' },
];

// ─── Book Number ──────────────────────────────────────────────────────────────────
export const FALLBACK_BOOK_NO = [
    { value: '11', label: '11 - Revenue' },
    { value: '12', label: '12 - Capital' },
    { value: '13', label: '13 - Public Debt' },
    { value: '14', label: '14 - Loans & Advances' },
    { value: '15', label: '15 - Transfers' },
];