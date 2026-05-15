/**
 * dropdownService.js
 * src/services/dropdownService.js
 * ─────────────────────────────────────────────────────────────────
 * Centralised service for fetching dropdown option lists from the API.
 *
 * All endpoints follow the pattern:
 *   GET /valueset/<resource>          — standalone lists
 *   GET /valueset/<resource>?<param>  — dependent lists
 *
 * Response shapes accepted from the API:
 *   [{ value: "01", label: "01 - Name" }, ...]
 *   [{ code:  "01", name:  "Name" }, ...]
 *   { data: [...] }
 */

import apiClient from '../../../services/apiClient.js';


// ─── Normaliser ───────────────────────────────────────────────────────────────
// Accepts { value, label }, { code, name }, { headNo, nomenclature } etc.
// and always returns { value: string, label: string }.
const normalise = (items = []) =>
    items
        .map((item) => {
            const value = String(
                item.value ?? item.code ?? item.headNo ?? item.id ?? ''
            );
            const name = String(
                item.label ??
                item.name ??
                item.nomenclature ??
                item.description ??
                ''
            );
            // Build a "code - name" label only when we have both parts and
            // the name doesn't already start with the code (avoid "01 - 01 - X")
            const label = name && value && !name.startsWith(value)
                ? `${value} - ${name}`
                : name || value;
 
            return { value, label };
        })
        .filter((item) => item.value !== '');
 
// ─── Generic fetcher ─────────────────────────────────────────────────────────
/**
 * @param {string}   path     - API path e.g. '/valueset/sector'
 * @param {object}   params   - Query params
 */
const fetchOptions = async (path, params = {}) => {
    const response = await apiClient.get(path, { params });
    const data = response?.data;
 
    // Handle flat arrays and wrapped { data: [...] } shapes
    const raw = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];
 
    return normalise(raw);
};
 
// ─── Public API ───────────────────────────────────────────────────────────────
export const dropdownService = {
    /** GET /valueset/sector */
    fetchSector: () =>
        fetchOptions('/valueset/sector'),
 
    /**
     * GET /valueset/subsector?sectorCode=<code>
     */
    fetchSubSector: (sectorCode) =>
        sectorCode
            ? fetchOptions('/valueset/subsector', { sectorCode })
            : Promise.resolve([]),
 
    /** GET /valueset/major */
    fetchMajorHead: () =>
        fetchOptions('/valueset/major'),
 
    /**
     * GET /valueset/submajor?majorCode=<code>
     */
    fetchSubMajorHead: (majorCode) =>
        majorCode
            ? fetchOptions('/valueset/submajor', { majorCode })
            : Promise.resolve([]),
 
    /** GET /valueset/object */
    fetchObjectHead: () =>
        fetchOptions('/valueset/object'),
 
    /**
     * GET /valueset/bookNo
     *
     * This fetches the approved Book Number list for use as a dropdown
     * option inside Demand creation — same /valueset pattern as all
     * other lookups. NOT the same as /bookNo/fetch which is the
     * Book Number master worklist endpoint.
     */
    fetchBookNo: () =>
        fetchOptions('/valueset/bookno'),
};
 
export default dropdownService;