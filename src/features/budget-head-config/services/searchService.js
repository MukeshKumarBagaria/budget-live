/**
 * searchService.js
 * ─────────────────────────────────────────────────────────────────
 * API service for search functionality (Sprint 2).
 *
 * Two search types:
 *   Type-1: Filter search  — POST /valueset/search with DTO body
 *   Type-2: Global search  — POST /valueset/search?search=<term>
 *
 * Both return a Spring Page response:
 *   { content: [], totalPages, totalElements, ... }
 *
 * Book Number uses /bookNo/search instead of /valueset/search.
 */

import apiClient from '../../../services/apiClient.js';
import { SEARCH_HEAD_MAPPING } from '../utils/searchConfig.jsx';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const getBaseRoute = (headType) => {
    const mapping = SEARCH_HEAD_MAPPING[headType];
    return mapping?.apiType === 'bookNo' ? '/bookNo/search' : '/valueset/search';
};

const getHeadName = (headType) => {
    return SEARCH_HEAD_MAPPING[headType]?.headName ?? null;
};

/**
 * Normalises the Spring Page response into a clean object.
 */
const normalisePageResponse = (data) => ({
    records:       data?.content ?? [],
    totalPages:    data?.totalPages ?? 1,
    totalElements: data?.totalElements ?? 0,
    currentPage:   data?.pageable?.pageNumber ?? 0,
    pageSize:      data?.pageable?.pageSize ?? 10,
    isFirst:       data?.first ?? true,
    isLast:        data?.last ?? true,
});

/**
 * Strips empty/null/undefined values from the filter object
 * so only filled fields are sent to the API.
 * Also handles 'all' value for radio fields (treated as no filter).
 * For activeFlag, 'all' means don't filter by active status (show both active and inactive).
 */
const cleanFilters = (filters) => {
    const cleaned = {};
    Object.entries(filters).forEach(([key, value]) => {
        if (value === '' || value == null) return;
        if (value === 'all') {
            // For activeFlag, 'all' means don't send it to the API (show both active and inactive)
            // For other radio fields, also skip sending
            return;
        }
        cleaned[key] = value;
    });
    return cleaned;
};

// ─── Public API ───────────────────────────────────────────────────────────────

export const searchService = {
    /**
     * Type-1: Filter Search
     * Searches using specific field filters (top section of search page).
     *
     * POST /valueset/search?page=0&size=10&sortBy=createdAt&direction=desc
     * Body: { headName: "Minor Head", headNo: "434", ... }
     *
     * @param {string} headType    - Route slug (e.g. 'demand-head')
     * @param {object} filters     - Field filter values from the search form
     * @param {object} pagination  - { page, size, sortBy, direction }
     */
    async searchByFilters(headType, filters = {}, {
        page = 0,
        size = 10,
        sortBy = 'createdAt',
        direction = 'desc',
    } = {}) {
        const baseRoute = getBaseRoute(headType);
        const headName  = getHeadName(headType);
        const cleaned   = cleanFilters(filters);

        const body = {
            ...(headName ? { headName } : {}),
            ...cleaned,
        };

        const response = await apiClient.post(baseRoute, body, {
            params: { page, size, sortBy, direction },
        });

        return normalisePageResponse(response?.data);
    },

    /**
     * Type-2: Global Search
     * Searches across multiple fields using a single search term
     * (bottom section search input in results table).
     *
     * POST /valueset/search?page=0&size=10&search=rev
     * Body: { headName: "Minor Head" }
     *
     * Searches across: headNo, nomenclature, nomenclatureHin,
     * demandType, sectorCode, subsectorCode, bookNo.
     * Case-insensitive, partial match, OR condition.
     *
     * @param {string} headType    - Route slug (e.g. 'demand-head')
     * @param {string} searchTerm  - Free-text search query
     * @param {object} pagination  - { page, size, sortBy, direction }
     */
    async searchGlobal(headType, searchTerm = '', {
        page = 0,
        size = 10,
        sortBy = 'createdAt',
        direction = 'desc',
    } = {}) {
        const baseRoute = getBaseRoute(headType);
        const headName  = getHeadName(headType);

        const body = {
            ...(headName ? { headName } : {}),
        };

        const params = { page, size, sortBy, direction };
        if (searchTerm.trim()) {
            params.search = searchTerm.trim();
        }

        const response = await apiClient.post(baseRoute, body, { params });

        return normalisePageResponse(response?.data);
    },
};

export default searchService;
