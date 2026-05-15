/**
 * useAuditTrail.js
 * src/hooks/useAuditTrail.js
 * ─────────────────────────────────────────────────────────────────
 * Fetches the audit trail for a budget head from the API.
 *
 * Endpoint: GET /valueset/audit?txnId=<txnDtlId>
 *
 * Usage:
 *   const { entries, loading, error, refetch } =
 *       useAuditTrail(txnDtlId, budgetHeadType);
 *
 * Pass budgetHeadType so entries can be filtered to relevant fields only.
 * Call refetch() after every action to show the new row immediately.
 */

import { useState, useEffect, useCallback } from "react";
import apiClient from "../../../services/apiClient.js";
import { normalizeEntry } from "../audit/auditTrail.constants.js";

export function useAuditTrail(txnDtlId, budgetHeadType) {
    const [entries, setEntries]   = useState([]);
    const [loading, setLoading]   = useState(false);
    const [error,   setError]     = useState(null);

    const fetchData = useCallback(async () => {
        if (!txnDtlId) return;

        setLoading(true);
        setError(null);
        
        const valueset = budgetHeadType === "bookNo" ? "bookNo" : "valueset"

        try {
            const response = await apiClient.get(`/${valueset}/audit`, {
                params: { txnId: txnDtlId },
            });

            const data = response?.data;
            // API returns a flat array of audit entries
            const raw = Array.isArray(data)
                ? data
                : (data?.entries ?? data?.data ?? []);

            // Normalize each entry — pass budgetHeadType for field filtering
            const normalized = raw.map((entry, i) =>
                normalizeEntry(entry, i, budgetHeadType)
            );

            setEntries(normalized);
        } catch (err) {
            setError(err?.response?.data?.message || err?.message || "Failed to load audit trail.");
            setEntries([]);
        } finally {
            setLoading(false);
        }
    }, [txnDtlId, budgetHeadType]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    return { entries, loading, error, refetch: fetchData };
}