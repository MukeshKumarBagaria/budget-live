/**
 * useDropdownOptions.js
 * src/hooks/useDropdownOptions.js
 * ─────────────────────────────────────────────────────────────────
 * Fetches dropdown option lists from the API with:
 *   • In-memory caching — the same list is never fetched twice per session
 *
 * Usage:
 *
 *   // Standalone dropdown (sector, majorHead, objectHead, bookNo)
 *   const { options, loading } = useDropdownOptions('sector');
 *
 *   // Dependent dropdown — re-fetches whenever dependsOnValue changes
 *   const { options, loading } = useDropdownOptions('subSector', sectorCode);
 *
 * Supported type keys:
 *   'sector' | 'subSector' | 'majorHead' | 'subMajorHead' | 'objectHead' | 'bookNo'
 *
 * Return value:
 *   { options: Array<{value,label}>, loading: boolean, error: string|null, refetch: Function }
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import dropdownService from '../services/dropdownService.js';
// ─── Module-level cache (per session, cleared on page refresh) ────────────────
const optionsCache = new Map();

const getCacheKey = (type, dep) => (dep ? `${type}::${dep}` : type);

// ─── Fetcher registry — maps type key → dropdownService method ────────────────
const FETCHERS = {
    sector:       (_dep) => dropdownService.fetchSector(),
    subSector:    (dep)  => dropdownService.fetchSubSector(dep),
    majorHead:    (_dep) => dropdownService.fetchMajorHead(),
    subMajorHead: (dep)  => dropdownService.fetchSubMajorHead(dep),
    objectHead:   (_dep) => dropdownService.fetchObjectHead(),
    bookNo:       (_dep) => dropdownService.fetchBookNo(),
};

// Types that require a parent value — clear options when parent is empty
const DEPENDENT_TYPES = new Set(['subSector', 'subMajorHead']);

/**
 * @param {string}      type           - One of the supported type keys
 * @param {string|null} dependsOnValue - Parent dropdown value (dependent dropdowns only)
 */
export function useDropdownOptions(type, dependsOnValue = null) {
    const [options, setOptions] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error,   setError]   = useState(null);
    const latestController      = useRef(null);

    const load = useCallback(async (dep) => {
        // Dependent type with no parent selected — clear and stop
        if (DEPENDENT_TYPES.has(type) && !dep) {
            setOptions([]);
            setLoading(false);
            setError(null);
            return;
        }

        const cacheKey = getCacheKey(type, dep);

        // Serve from cache immediately (no loading flash)
        if (optionsCache.has(cacheKey)) {
            setOptions(optionsCache.get(cacheKey));
            setLoading(false);
            setError(null);
            return;
        }

        const fetcher = FETCHERS[type];
        if (!fetcher) {
            console.warn(`[useDropdownOptions] Unknown type: "${type}"`);
            setOptions([]);
            return;
        }

        // Cancel any in-flight request for the previous value
        latestController.current?.abort();
        const controller = new AbortController();
        latestController.current = controller;

        setLoading(true);
        setError(null);

        try {
            const result = await fetcher(dep);

            if (controller.signal.aborted) return;

            optionsCache.set(cacheKey, result);
            setOptions(result);
        } catch (err) {
            if (controller.signal.aborted) return;
            console.error(`[useDropdownOptions] Failed to fetch "${type}":`, err);
            setError(err?.message || 'Failed to load options');
            setOptions([]);
        } finally {
            if (!controller.signal.aborted) setLoading(false);
        }
    }, [type]); // dependsOnValue is passed at call-time, not closed over

    useEffect(() => {
        load(dependsOnValue);
        return () => latestController.current?.abort();
    }, [load, dependsOnValue]);

    /** Force a re-fetch, bypassing the cache (e.g. after a create action) */
    const refetch = useCallback(() => {
        const cacheKey = getCacheKey(type, dependsOnValue);
        optionsCache.delete(cacheKey);
        load(dependsOnValue);
    }, [type, dependsOnValue, load]);

    return { options, loading, error, refetch };
}

/** Clear the entire cache — call this on logout if needed */
export const clearDropdownCache = () => optionsCache.clear();