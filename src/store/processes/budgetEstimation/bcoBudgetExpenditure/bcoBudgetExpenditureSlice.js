import { createAsyncThunk, createSelector, createSlice } from '@reduxjs/toolkit';
import {
    fetchBcoAllDDOs,
    fetchBcoSchemes,
    fetchBcoSchemeWorkspace,
    saveBcoConsolidationDraft,
    submitBcoConsolidation,
} from '@/services/budgetExpenditureBcoApi';

/**
 * BCO Budget Expenditure slice — full BCO Creator workspace.
 *
 * State is organised per-scheme (selectedSchemeCode) because the BCO works on one scheme
 * at a time. All numeric values are stored in Thousands.
 *
 * Implements the rules from user story RM_BCO_01..RM_BCO_31:
 *  - DDO submission decisions (accept/reject/pending) with bulk accept
 *  - BCO edits on individual DDO submissions
 *  - System-generated estimates on behalf of non-submitted DDOs
 *  - BCO-level consolidated overrides (manual or system-generated)
 *  - Newly opened BCO budget lines with token amount
 *  - Scheme planning (outcome / SDG / geography / sector)
 *  - Centrally-sponsored share allocation (State/Centre/Others = 100%)
 *  - Ceiling validation (Total/Capital/Revenue) with breach justification + attachment
 *  - Yearly committee cap with breach justification
 */

const emptyDecisionMap = () => ({});

const initialState = {
    // All DDOs assigned to this BCO (scheme-independent)
    allDDOs: [],
    allDDOsStatus: 'idle',

    // Scheme list
    schemes: [],
    schemesLoadStatus: 'idle',
    schemesError: null,

    // Workspace (per-selected scheme)
    selectedSchemeCode: null,
    selectedDDOCode: null,
    viewMode: 'scheme', // 'scheme' | 'ddo'

    budgetLines: [],
    submissions: [],
    assignedDDOs: [],
    schemePlanningConfig: null,
    ceilings: { total: 0, capital: 0, revenue: 0 },
    yearlyCap: 0,

    // BCO Creator working state
    decisionsBySubmissionId: emptyDecisionMap(),
    editsBySubmissionId: {}, // { [submissionId]: { re, be1, be2, be3, remarks } }
    consolidatedDraftByLineId: {}, // { [lineId]: { re, be1, be2, be3, remarks, source } }
    newBudgetLinesByScheme: {}, // { [schemeCode]: [{ id, budgetHead, hoaId, nature, tokenAmount, status }] }

    // Scheme-level planning, share, ceiling state
    schemePlanningByScheme: {}, // { [schemeCode]: { sc,st,women,child,youth, sdgs:[], geography:[{tag,pct}], sector } }
    shareAllocationByScheme: {}, // { [schemeCode]: { state, centre, others, segmentCode } }
    ceilingBreachByScheme: {}, // { [schemeCode]: { exceeds:{total,capital,revenue}, extraAmount, justification, attachmentName } }
    committeeCapBreachByScheme: {}, // { [schemeCode]: { exceeds:bool, justification, attachmentName } }

    // Async flags
    workspaceLoadStatus: 'idle',
    workspaceError: null,
    saveStatus: 'idle',
    saveError: null,
    submitStatus: 'idle',
    submitError: null,
};

const SUBMISSION_FALLBACK_DECISION = 'pending';

function deriveInitialDecisionMap(submissions) {
    const map = {};
    (submissions || []).forEach((s) => {
        if (s.decision) map[s.id] = s.decision;
        else if (s.acceptedByBCO || s.submissionStatus === 'accepted') map[s.id] = 'accepted';
        else if (s.submissionStatus === 'rejected') map[s.id] = 'rejected';
        else map[s.id] = SUBMISSION_FALLBACK_DECISION;
    });
    return map;
}

/** Effective per-submission values (BCO edits take precedence over the DDO-reported figures). */
function effectiveSubmissionValues(submission, edits) {
    const e = edits || {};
    return {
        re: Number(e.re ?? submission.reviseEstimateCY ?? 0),
        be1: Number(e.be1 ?? submission.budgetEstimateNextYear ?? 0),
        be2: Number(e.be2 ?? submission.forwardEstimateY2 ?? 0),
        be3: Number(e.be3 ?? submission.forwardEstimateY3 ?? 0),
    };
}

function aggregateAcceptedForLine(lineId, submissions, decisionsBySubmissionId, editsBySubmissionId) {
    const accepted = (submissions || []).filter(
        (s) => s.budgetLineItemId === lineId && (decisionsBySubmissionId[s.id] || 'pending') === 'accepted'
    );
    const totals = accepted.reduce(
        (acc, s) => {
            const v = effectiveSubmissionValues(s, editsBySubmissionId[s.id]);
            acc.re += v.re;
            acc.be1 += v.be1;
            acc.be2 += v.be2;
            acc.be3 += v.be3;
            return acc;
        },
        { re: 0, be1: 0, be2: 0, be3: 0 }
    );
    return { ...totals, acceptedCount: accepted.length };
}

// ────────────────────────────────────────────────────────────────────────────
// Thunks
// ────────────────────────────────────────────────────────────────────────────

export const loadBcoAllDDOs = createAsyncThunk(
    'bcoBudgetExpenditure/loadAllDDOs',
    async (_, { rejectWithValue }) => {
        try {
            return await fetchBcoAllDDOs();
        } catch (e) {
            return rejectWithValue(e?.message || 'Failed to load BCO DDOs');
        }
    }
);

export const loadBcoSchemes = createAsyncThunk(
    'bcoBudgetExpenditure/loadSchemes',
    async (_, { rejectWithValue }) => {
        try {
            return await fetchBcoSchemes();
        } catch (e) {
            return rejectWithValue(e?.response?.data?.message || e?.message || 'Failed to load BCO schemes');
        }
    }
);

export const loadBcoSchemeWorkspace = createAsyncThunk(
    'bcoBudgetExpenditure/loadWorkspace',
    async (schemeCode, { rejectWithValue }) => {
        try {
            const data = await fetchBcoSchemeWorkspace(schemeCode);
            return { schemeCode, ...data };
        } catch (e) {
            return rejectWithValue(
                e?.response?.data?.message || e?.message || 'Failed to load BCO workspace'
            );
        }
    }
);

export const persistBcoDraft = createAsyncThunk(
    'bcoBudgetExpenditure/persistDraft',
    async (payload, { rejectWithValue }) => {
        try {
            return await saveBcoConsolidationDraft(payload);
        } catch (e) {
            return rejectWithValue(e?.response?.data?.message || e?.message || 'Failed to save BCO draft');
        }
    }
);

export const submitBcoToVerifier = createAsyncThunk(
    'bcoBudgetExpenditure/submitToVerifier',
    async (payload, { rejectWithValue }) => {
        try {
            return await submitBcoConsolidation(payload);
        } catch (e) {
            return rejectWithValue(
                e?.response?.data?.message || e?.message || 'Failed to submit BCO consolidation'
            );
        }
    }
);

// ────────────────────────────────────────────────────────────────────────────
// Slice
// ────────────────────────────────────────────────────────────────────────────

const bcoBudgetExpenditureSlice = createSlice({
    name: 'bcoBudgetExpenditure',
    initialState,
    reducers: {
        hydrateBcoBudgetExpenditure: (state, { payload }) => {
            if (!payload || typeof payload !== 'object') return;
            const allowed = [
                'selectedSchemeCode',
                'selectedDDOCode',
                'viewMode',
                'decisionsBySubmissionId',
                'editsBySubmissionId',
                'consolidatedDraftByLineId',
                'newBudgetLinesByScheme',
                'schemePlanningByScheme',
                'shareAllocationByScheme',
                'ceilingBreachByScheme',
                'committeeCapBreachByScheme',
            ];
            allowed.forEach((k) => {
                if (payload[k] !== undefined) state[k] = payload[k];
            });
        },

        chooseBcoScheme: (state, { payload }) => {
            state.selectedSchemeCode = payload;
            state.selectedDDOCode = null;
        },
        // Sets scheme from within the DDO review step — does NOT clear the selected DDO.
        chooseBcoSchemeForReview: (state, { payload }) => {
            state.selectedSchemeCode = payload;
        },
        chooseBcoDDO: (state, { payload }) => {
            state.selectedDDOCode = payload || null;
        },
        setBcoViewMode: (state, { payload }) => {
            state.viewMode = payload === 'ddo' ? 'ddo' : 'scheme';
        },

        // Decisions on incoming DDO submissions
        setSubmissionDecision: (state, { payload }) => {
            const { submissionId, decision } = payload;
            state.decisionsBySubmissionId[submissionId] = decision;
        },
        acceptAllSubmissionsForLine: (state, { payload }) => {
            const lineId = payload?.lineId;
            state.submissions
                .filter((s) => s.budgetLineItemId === lineId && state.decisionsBySubmissionId[s.id] !== 'rejected')
                .forEach((s) => {
                    state.decisionsBySubmissionId[s.id] = 'accepted';
                });
        },
        acceptAllSubmissionsForDDO: (state, { payload }) => {
            const ddoCode = payload?.ddoCode;
            state.submissions
                .filter((s) => s.ddoCode === ddoCode && state.decisionsBySubmissionId[s.id] !== 'rejected')
                .forEach((s) => {
                    state.decisionsBySubmissionId[s.id] = 'accepted';
                });
        },
        acceptAllSubmissionsForScheme: (state) => {
            state.submissions
                .filter((s) => state.decisionsBySubmissionId[s.id] !== 'rejected')
                .forEach((s) => {
                    state.decisionsBySubmissionId[s.id] = 'accepted';
                });
        },

        // BCO edits on a specific DDO submission
        editDDOSubmission: (state, { payload }) => {
            const { submissionId, patch } = payload;
            state.editsBySubmissionId[submissionId] = {
                ...(state.editsBySubmissionId[submissionId] || {}),
                ...patch,
            };
        },
        resetDDOSubmissionEdits: (state, { payload }) => {
            const submissionId = payload?.submissionId;
            if (submissionId && state.editsBySubmissionId[submissionId]) {
                delete state.editsBySubmissionId[submissionId];
            }
        },
        discardDDOSubmission: (state, { payload }) => {
            const submissionId = payload?.submissionId;
            if (!submissionId) return;
            state.decisionsBySubmissionId[submissionId] = 'rejected';
        },

        // System-generated submissions on behalf of non-submitted DDOs
        injectSystemSubmissionForDDO: (state, { payload }) => {
            const { ddoCode, ddoName, lineId, schemeCode, generated } = payload || {};
            if (!ddoCode || !lineId || !generated) return;
            const id = `SYS_${schemeCode}_${ddoCode}_${lineId}`;
            const idx = state.submissions.findIndex((s) => s.id === id);
            const submission = {
                id,
                ddoCode,
                ddoName,
                budgetLineItemId: lineId,
                schemeCode,
                reviseEstimateCY: generated.re,
                budgetEstimateNextYear: generated.be1,
                forwardEstimateY2: generated.be2,
                forwardEstimateY3: generated.be3,
                submissionSource: 'system',
                submissionStatus: 'system_generated',
                acceptedByBCO: false,
                hasBreakup: false,
                generatedAt: generated.generatedAt,
            };
            if (idx >= 0) state.submissions[idx] = submission;
            else state.submissions.push(submission);
            state.decisionsBySubmissionId[id] = 'pending';
        },

        // BCO-level consolidated overrides per line
        setBcoConsolidatedLineDraft: (state, { payload }) => {
            const { lineId, patch, source } = payload;
            state.consolidatedDraftByLineId[lineId] = {
                ...(state.consolidatedDraftByLineId[lineId] || {}),
                ...patch,
                ...(source ? { source } : {}),
            };
        },
        resetBcoConsolidatedLineDraft: (state, { payload }) => {
            const lineId = payload?.lineId;
            if (lineId && state.consolidatedDraftByLineId[lineId]) {
                delete state.consolidatedDraftByLineId[lineId];
            }
        },
        applySystemEstimateAtBCOLevel: (state, { payload }) => {
            const { lineId, generated } = payload;
            if (!lineId || !generated) return;
            state.consolidatedDraftByLineId[lineId] = {
                re: generated.re,
                be1: generated.be1,
                be2: generated.be2,
                be3: generated.be3,
                remarks: generated.remarks,
                source: 'system',
            };
        },

        // BCO-opened new budget lines
        addBcoNewBudgetLine: (state, { payload }) => {
            const { schemeCode, line } = payload || {};
            if (!schemeCode || !line) return;
            const bucket = state.newBudgetLinesByScheme[schemeCode] || [];
            const exists = bucket.find((b) => b.id === line.id);
            if (exists) return;
            state.newBudgetLinesByScheme[schemeCode] = [...bucket, line];
        },
        removeBcoNewBudgetLine: (state, { payload }) => {
            const { schemeCode, lineId } = payload || {};
            if (!schemeCode || !lineId) return;
            state.newBudgetLinesByScheme[schemeCode] = (state.newBudgetLinesByScheme[schemeCode] || []).filter(
                (b) => b.id !== lineId
            );
        },

        // Scheme-level planning, share, ceiling
        setSchemePlanning: (state, { payload }) => {
            const { schemeCode, patch } = payload;
            state.schemePlanningByScheme[schemeCode] = {
                ...(state.schemePlanningByScheme[schemeCode] || {}),
                ...patch,
            };
        },
        setShareAllocation: (state, { payload }) => {
            const { schemeCode, patch } = payload;
            state.shareAllocationByScheme[schemeCode] = {
                ...(state.shareAllocationByScheme[schemeCode] || {}),
                ...patch,
            };
        },
        setCeilingBreach: (state, { payload }) => {
            const { schemeCode, patch } = payload;
            state.ceilingBreachByScheme[schemeCode] = {
                ...(state.ceilingBreachByScheme[schemeCode] || {}),
                ...patch,
            };
        },
        setCommitteeCapBreach: (state, { payload }) => {
            const { schemeCode, patch } = payload;
            state.committeeCapBreachByScheme[schemeCode] = {
                ...(state.committeeCapBreachByScheme[schemeCode] || {}),
                ...patch,
            };
        },

        resetBcoBudgetExpenditure: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadBcoAllDDOs.pending, (state) => {
                state.allDDOsStatus = 'loading';
            })
            .addCase(loadBcoAllDDOs.fulfilled, (state, action) => {
                state.allDDOsStatus = 'succeeded';
                state.allDDOs = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(loadBcoAllDDOs.rejected, (state) => {
                state.allDDOsStatus = 'failed';
            })

            .addCase(loadBcoSchemes.pending, (state) => {
                state.schemesLoadStatus = 'loading';
                state.schemesError = null;
            })
            .addCase(loadBcoSchemes.fulfilled, (state, action) => {
                state.schemesLoadStatus = 'succeeded';
                state.schemes = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(loadBcoSchemes.rejected, (state, action) => {
                state.schemesLoadStatus = 'failed';
                state.schemesError = action.payload || action.error.message;
            })

            .addCase(loadBcoSchemeWorkspace.pending, (state) => {
                state.workspaceLoadStatus = 'loading';
                state.workspaceError = null;
            })
            .addCase(loadBcoSchemeWorkspace.fulfilled, (state, action) => {
                state.workspaceLoadStatus = 'succeeded';
                state.selectedSchemeCode = action.payload.schemeCode;
                state.budgetLines = Array.isArray(action.payload.budgetLines) ? action.payload.budgetLines : [];
                state.submissions = Array.isArray(action.payload.submissions) ? action.payload.submissions : [];
                state.assignedDDOs = Array.isArray(action.payload.assignedDDOs) ? action.payload.assignedDDOs : [];
                state.schemePlanningConfig = action.payload.schemePlanningConfig || null;
                state.ceilings = action.payload.ceilings || { total: 0, capital: 0, revenue: 0 };
                state.yearlyCap = Number(action.payload.yearlyCap || 0);

                // Preserve existing user choices for this scheme when re-loading;
                // only initialize decisions for newly arrived submissions that have no decision yet.
                const existing = state.decisionsBySubmissionId || {};
                const initial = deriveInitialDecisionMap(state.submissions);
                Object.keys(initial).forEach((k) => {
                    if (existing[k] === undefined) existing[k] = initial[k];
                });
                state.decisionsBySubmissionId = existing;
            })
            .addCase(loadBcoSchemeWorkspace.rejected, (state, action) => {
                state.workspaceLoadStatus = 'failed';
                state.workspaceError = action.payload || action.error.message;
                state.budgetLines = [];
                state.submissions = [];
                state.assignedDDOs = [];
            })

            .addCase(persistBcoDraft.pending, (state) => {
                state.saveStatus = 'loading';
                state.saveError = null;
            })
            .addCase(persistBcoDraft.fulfilled, (state) => {
                state.saveStatus = 'succeeded';
            })
            .addCase(persistBcoDraft.rejected, (state, action) => {
                state.saveStatus = 'failed';
                state.saveError = action.payload || action.error.message;
            })

            .addCase(submitBcoToVerifier.pending, (state) => {
                state.submitStatus = 'loading';
                state.submitError = null;
            })
            .addCase(submitBcoToVerifier.fulfilled, (state) => {
                state.submitStatus = 'succeeded';
            })
            .addCase(submitBcoToVerifier.rejected, (state, action) => {
                state.submitStatus = 'failed';
                state.submitError = action.payload || action.error.message;
            });
    },
});

export const {
    hydrateBcoBudgetExpenditure,
    chooseBcoScheme,
    chooseBcoSchemeForReview,
    chooseBcoDDO,
    setBcoViewMode,
    setSubmissionDecision,
    acceptAllSubmissionsForLine,
    acceptAllSubmissionsForDDO,
    acceptAllSubmissionsForScheme,
    editDDOSubmission,
    resetDDOSubmissionEdits,
    discardDDOSubmission,
    injectSystemSubmissionForDDO,
    setBcoConsolidatedLineDraft,
    resetBcoConsolidatedLineDraft,
    applySystemEstimateAtBCOLevel,
    addBcoNewBudgetLine,
    removeBcoNewBudgetLine,
    setSchemePlanning,
    setShareAllocation,
    setCeilingBreach,
    setCommitteeCapBreach,
    resetBcoBudgetExpenditure,
} = bcoBudgetExpenditureSlice.actions;

// ────────────────────────────────────────────────────────────────────────────
// Selectors
// ────────────────────────────────────────────────────────────────────────────

export const selectBcoBudgetExpenditureState = (state) =>
    state.processes.budgetEstimation.bcoBudgetExpenditure;

/** Per-line consolidated rows merged from accepted DDO submissions and BCO manual overrides. */
export const selectBcoRows = createSelector([selectBcoBudgetExpenditureState], (s) => {
    const lines = [
        ...(s.budgetLines || []),
        ...(s.newBudgetLinesByScheme?.[s.selectedSchemeCode] || []),
    ];
    return lines.map((line) => {
        const accepted = aggregateAcceptedForLine(
            line.id,
            s.submissions,
            s.decisionsBySubmissionId,
            s.editsBySubmissionId
        );
        const manual = s.consolidatedDraftByLineId?.[line.id] || {};
        const ddoSubmissionCount = (s.submissions || []).filter((x) => x.budgetLineItemId === line.id).length;
        return {
            lineId: line.id,
            budgetHead: line.budgetHead,
            majorHead: line.majorHead,
            objectHead: line.objectHead,
            schemeName: line.schemeNomenclature || line.scheme,
            isNewLine: Boolean(line.isNew),
            tokenAmount: line.tokenAmount || 0,
            ddoSubmissionCount,
            acceptedCount: accepted.acceptedCount,
            consolidatedRE: Number(manual.re ?? accepted.re),
            consolidatedBE1: Number(manual.be1 ?? accepted.be1),
            consolidatedBE2: Number(manual.be2 ?? accepted.be2),
            consolidatedBE3: Number(manual.be3 ?? accepted.be3),
            remarks: manual.remarks || '',
            consolidationSource:
                Object.keys(manual).length > 0 ? manual.source || 'manual' : 'aggregate',
        };
    });
});

/** Totals for ceiling validation. Splits by Capital vs Revenue based on major head. */
export const selectBcoTotals = createSelector(
    [selectBcoBudgetExpenditureState, selectBcoRows],
    (s, rows) => {
        const total = rows.reduce((acc, r) => acc + Number(r.consolidatedBE1 || 0), 0);
        const capital = rows
            .filter((r) => /^[45]/.test(String(r.majorHead || '')))
            .reduce((acc, r) => acc + Number(r.consolidatedBE1 || 0), 0);
        const revenue = rows
            .filter((r) => /^[23]/.test(String(r.majorHead || '')))
            .reduce((acc, r) => acc + Number(r.consolidatedBE1 || 0), 0);
        return {
            total,
            capital,
            revenue,
            ceilings: s.ceilings || { total: 0, capital: 0, revenue: 0 },
            exceedsTotal: total > Number(s.ceilings?.total || 0),
            exceedsCapital: capital > Number(s.ceilings?.capital || 0),
            exceedsRevenue: revenue > Number(s.ceilings?.revenue || 0),
            yearlyCap: Number(s.yearlyCap || 0),
            exceedsYearlyCap: total > Number(s.yearlyCap || 0),
        };
    }
);

/** Aggregated stats for header cards. */
export const selectBcoSchemeStats = createSelector([selectBcoBudgetExpenditureState], (s) => {
    const subs = s.submissions || [];
    const decisions = s.decisionsBySubmissionId || {};
    const totalDDOs = (s.assignedDDOs || []).length;
    const submittedDDOs = new Set(
        subs.filter((x) => x.submissionSource !== 'system').map((x) => x.ddoCode)
    ).size;
    const accepted = subs.filter((x) => decisions[x.id] === 'accepted').length;
    const pending = subs.filter((x) => (decisions[x.id] || 'pending') === 'pending').length;
    const systemGen = subs.filter((x) => x.submissionSource === 'system').length;
    return {
        totalDDOs,
        submittedDDOs,
        nonSubmittedDDOs: Math.max(totalDDOs - submittedDDOs, 0),
        totalSubmissions: subs.length,
        accepted,
        pending,
        systemGen,
    };
});

/** Whether the current BCO consolidation can be submitted to the verifier. */
export const selectBcoCanSubmit = createSelector(
    [selectBcoBudgetExpenditureState, selectBcoRows, selectBcoTotals],
    (s, rows, totals) => {
        if (!rows.length) return { canSubmit: false, reason: 'No budget lines to submit.' };
        const allFilled = rows.every(
            (r) =>
                Number(r.consolidatedRE || 0) > 0 &&
                Number(r.consolidatedBE1 || 0) > 0 &&
                Number(r.consolidatedBE2 || 0) > 0 &&
                Number(r.consolidatedBE3 || 0) > 0
        );
        if (!allFilled) {
            return {
                canSubmit: false,
                reason: 'Every line must have non-zero RE, BE1, BE2, and BE3.',
            };
        }

        const breach = s.ceilingBreachByScheme?.[s.selectedSchemeCode] || {};
        const breaches = totals.exceedsTotal || totals.exceedsCapital || totals.exceedsRevenue;
        if (breaches && (!breach.justification || !breach.attachmentName)) {
            return {
                canSubmit: false,
                reason: 'Ceiling exceeded — justification and supporting document are mandatory.',
            };
        }

        const capBreach = s.committeeCapBreachByScheme?.[s.selectedSchemeCode] || {};
        if (totals.exceedsYearlyCap && (!capBreach.justification || !capBreach.attachmentName)) {
            return {
                canSubmit: false,
                reason: 'Committee year-wise cap exceeded — justification and supporting document are mandatory.',
            };
        }

        const planning = s.schemePlanningConfig || {};
        const share = s.shareAllocationByScheme?.[s.selectedSchemeCode] || {};
        if (planning.isCentrallySponsored) {
            const sum =
                Number(share.state || 0) + Number(share.centre || 0) + Number(share.others || 0);
            if (Math.abs(sum - 100) > 0.01) {
                return {
                    canSubmit: false,
                    reason: 'Centre/State/Others share must total exactly 100% for Centrally Sponsored Schemes.',
                };
            }
        }

        return { canSubmit: true, reason: '' };
    }
);

export default bcoBudgetExpenditureSlice.reducer;
