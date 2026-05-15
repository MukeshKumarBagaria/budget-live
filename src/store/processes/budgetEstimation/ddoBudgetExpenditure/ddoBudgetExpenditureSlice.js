import { createAsyncThunk, createSlice, createSelector } from '@reduxjs/toolkit';
import {
    fetchDdoSchemes,
    fetchDdoSchemeWorkspace,
    saveDdoEstimationDraft,
    submitDdoSchemeEstimations,
} from '@/services/budgetExpenditureDdoApi';

/**
 * DDO Budget Expenditure Estimation (creator / verifier / approver flows).
 * Mounted at: state.processes.budgetEstimation.ddoBudgetExpenditure
 *
 * Siblings to add later: bcoBudgetExpenditure, adminBudgetExpenditure, fdBudgetExpenditure.
 */

const initialState = {
    /** Last workspace fetch role: creator | verifier | approver */
    activeWorkspaceRole: null,

    schemes: [],
    schemesLoadStatus: 'idle',
    schemesError: null,

    selectedSchemeCode: null,
    /** @type {string[]} */
    filledSchemeCodes: [],
    /** Draft patches persisted by scheme code: { [schemeCode]: { [lineId]: patch } } */
    schemeDraftsByCode: {},
    /** Line completion persisted by scheme: { [schemeCode]: { [lineId]: boolean } } */
    schemeLineCompletionByCode: {},

    budgetLines: [],
    baseEstimations: [],
    /** Line-level unsaved edits merged over baseEstimations for the UI */
    draftByLineId: {},

    workspaceLoadStatus: 'idle',
    workspaceError: null,

    saveStatus: 'idle',
    saveError: null,
    lastSavedLineId: null,

    submitStatus: 'idle',
    submitError: null,
};

function mergeEstimation(base, draft) {
    if (!draft || Object.keys(draft).length === 0) return base;
    return { ...base, ...draft };
}

function isLineComplete(estimationLike) {
    return (
        Number(estimationLike?.reviseEstimateCY || 0) > 0 &&
        Number(estimationLike?.budgetEstimateNextYear || 0) > 0
    );
}

function syncFilledSchemeCodes(state, schemeCode) {
    const schemeMeta = (state.schemes || []).find((s) => s.code === schemeCode);
    const requiredCount = Number(schemeMeta?.budgetLineCount || 0);
    const completionMap = state.schemeLineCompletionByCode?.[schemeCode] || {};
    const completeCount = Object.values(completionMap).filter(Boolean).length;
    const isComplete = requiredCount > 0 && completeCount >= requiredCount;
    const hasCode = state.filledSchemeCodes.includes(schemeCode);
    if (isComplete && !hasCode) state.filledSchemeCodes.push(schemeCode);
    if (!isComplete && hasCode) {
        state.filledSchemeCodes = state.filledSchemeCodes.filter((c) => c !== schemeCode);
    }
}

export const loadDdoSchemes = createAsyncThunk(
    'ddoBudgetExpenditure/loadSchemes',
    async (_, { rejectWithValue }) => {
        try {
            return await fetchDdoSchemes();
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || 'Failed to load schemes';
            return rejectWithValue(message);
        }
    }
);

export const loadDdoSchemeWorkspace = createAsyncThunk(
    'ddoBudgetExpenditure/loadWorkspace',
    async (arg, { rejectWithValue }) => {
        const schemeCode = typeof arg === 'string' ? arg : arg.schemeCode;
        const role = typeof arg === 'string' ? 'creator' : (arg.role ?? 'creator');
        try {
            const data = await fetchDdoSchemeWorkspace(schemeCode, role);
            return { schemeCode, role, ...data };
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || 'Failed to load budget data';
            return rejectWithValue(message);
        }
    }
);

export const persistDdoLineDraft = createAsyncThunk(
    'ddoBudgetExpenditure/persistLineDraft',
    async ({ budgetLineItemId, payload }, { rejectWithValue }) => {
        try {
            return await saveDdoEstimationDraft(budgetLineItemId, payload);
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || 'Save failed';
            return rejectWithValue({ budgetLineItemId, message });
        }
    }
);

export const submitDdoWorkspace = createAsyncThunk(
    'ddoBudgetExpenditure/submitWorkspace',
    async ({ schemeCode, estimationIds, estimations, workspaceRole = 'creator' }, { rejectWithValue }) => {
        try {
            return await submitDdoSchemeEstimations(
                schemeCode,
                { estimationIds, estimations },
                workspaceRole
            );
        } catch (e) {
            const message = e?.response?.data?.message || e?.message || 'Submit failed';
            return rejectWithValue(message);
        }
    }
);

const ddoBudgetExpenditureSlice = createSlice({
    name: 'ddoBudgetExpenditure',
    initialState,
    reducers: {
        hydrateDdoBudgetExpenditure: (state, { payload }) => {
            if (!payload || typeof payload !== 'object') return;
            state.selectedSchemeCode = payload.selectedSchemeCode ?? state.selectedSchemeCode;
            state.filledSchemeCodes = Array.isArray(payload.filledSchemeCodes)
                ? payload.filledSchemeCodes
                : state.filledSchemeCodes;
            state.schemeDraftsByCode =
                payload.schemeDraftsByCode && typeof payload.schemeDraftsByCode === 'object'
                    ? payload.schemeDraftsByCode
                    : state.schemeDraftsByCode;
            state.schemeLineCompletionByCode =
                payload.schemeLineCompletionByCode &&
                typeof payload.schemeLineCompletionByCode === 'object'
                    ? payload.schemeLineCompletionByCode
                    : state.schemeLineCompletionByCode;
        },
        chooseScheme: (state, { payload }) => {
            const { schemeCode, previousSchemeCode } = payload;
            if (
                previousSchemeCode &&
                previousSchemeCode !== schemeCode &&
                !state.filledSchemeCodes.includes(previousSchemeCode)
            ) {
                state.filledSchemeCodes.push(previousSchemeCode);
            }
            state.selectedSchemeCode = schemeCode;
            state.draftByLineId = state.schemeDraftsByCode?.[schemeCode] || {};
        },
        patchLineDraft: (state, { payload }) => {
            const { lineId, patch, schemeCode: payloadSchemeCode } = payload;
            const schemeCode = payloadSchemeCode || state.selectedSchemeCode;
            const mergedDraft = {
                ...(state.draftByLineId[lineId] || {}),
                ...patch,
            };
            state.draftByLineId[lineId] = mergedDraft;

            if (schemeCode) {
                state.schemeDraftsByCode[schemeCode] = {
                    ...(state.schemeDraftsByCode[schemeCode] || {}),
                    [lineId]: mergedDraft,
                };
                const base = state.baseEstimations.find((e) => e.budgetLineItemId === lineId) || {};
                const mergedLine = mergeEstimation(base, mergedDraft);
                state.schemeLineCompletionByCode[schemeCode] = {
                    ...(state.schemeLineCompletionByCode[schemeCode] || {}),
                    [lineId]: isLineComplete(mergedLine),
                };
                syncFilledSchemeCodes(state, schemeCode);
            }
        },
        clearLineDraft: (state, { payload }) => {
            const lineId = payload?.lineId;
            if (lineId && state.draftByLineId[lineId]) {
                delete state.draftByLineId[lineId];
            }
        },
        resetDdoBudgetExpenditure: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            .addCase(loadDdoSchemes.pending, (state) => {
                state.schemesLoadStatus = 'loading';
                state.schemesError = null;
            })
            .addCase(loadDdoSchemes.fulfilled, (state, action) => {
                state.schemesLoadStatus = 'succeeded';
                state.schemes = Array.isArray(action.payload) ? action.payload : [];
            })
            .addCase(loadDdoSchemes.rejected, (state, action) => {
                state.schemesLoadStatus = 'failed';
                state.schemesError = action.payload || action.error.message;
            })

            .addCase(loadDdoSchemeWorkspace.pending, (state) => {
                state.workspaceLoadStatus = 'loading';
                state.workspaceError = null;
            })
            .addCase(loadDdoSchemeWorkspace.fulfilled, (state, action) => {
                state.workspaceLoadStatus = 'succeeded';
                state.activeWorkspaceRole = action.payload.role ?? 'creator';
                state.budgetLines = action.payload.budgetLines ?? [];
                state.baseEstimations = action.payload.estimations ?? [];
                const schemeCode = action.payload.schemeCode;
                const existingDrafts = state.schemeDraftsByCode?.[schemeCode] || {};
                state.draftByLineId = existingDrafts;
                const completionMap = {};
                state.baseEstimations.forEach((est) => {
                    const lineId = est.budgetLineItemId;
                    completionMap[lineId] = isLineComplete(mergeEstimation(est, existingDrafts[lineId]));
                });
                state.schemeLineCompletionByCode[schemeCode] = completionMap;
                syncFilledSchemeCodes(state, schemeCode);
            })
            .addCase(loadDdoSchemeWorkspace.rejected, (state, action) => {
                state.workspaceLoadStatus = 'failed';
                state.workspaceError = action.payload || action.error.message;
                state.budgetLines = [];
                state.baseEstimations = [];
            })

            .addCase(persistDdoLineDraft.pending, (state) => {
                state.saveStatus = 'loading';
                state.saveError = null;
            })
            .addCase(persistDdoLineDraft.fulfilled, (state, action) => {
                state.saveStatus = 'succeeded';
                state.lastSavedLineId = action.meta.arg.budgetLineItemId;
            })
            .addCase(persistDdoLineDraft.rejected, (state, action) => {
                state.saveStatus = 'failed';
                const p = action.payload;
                state.saveError = typeof p === 'object' && p?.message ? p.message : String(p);
            })

            .addCase(submitDdoWorkspace.pending, (state) => {
                state.submitStatus = 'loading';
                state.submitError = null;
            })
            .addCase(submitDdoWorkspace.fulfilled, (state) => {
                state.submitStatus = 'succeeded';
            })
            .addCase(submitDdoWorkspace.rejected, (state, action) => {
                state.submitStatus = 'failed';
                state.submitError = action.payload || action.error.message;
            });
    },
});

export const {
    hydrateDdoBudgetExpenditure,
    chooseScheme,
    patchLineDraft,
    clearLineDraft,
    resetDdoBudgetExpenditure,
} = ddoBudgetExpenditureSlice.actions;

/** Root state: `state.processes.budgetEstimation.ddoBudgetExpenditure` */
export const selectDdoBudgetExpenditureState = (state) =>
    state.processes.budgetEstimation.ddoBudgetExpenditure;

export const selectDdoBudgetExpenditureMergedEstimations = createSelector(
    [selectDdoBudgetExpenditureState],
    (s) => {
        const drafts = s.draftByLineId;
        return (s.baseEstimations || []).map((est) => {
            const id = est.budgetLineItemId;
            return mergeEstimation(est, drafts[id]);
        });
    }
);

export const selectDdoBudgetExpenditureFilledSchemesSet = createSelector(
    [selectDdoBudgetExpenditureState],
    (s) => new Set(s.filledSchemeCodes)
);

export default ddoBudgetExpenditureSlice.reducer;
