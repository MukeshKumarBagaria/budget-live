import { useCallback, useEffect, useMemo } from 'react';
import { toast } from 'sonner';
import { useAppDispatch, useAppSelector } from '@/store';
import {
    acceptAllSubmissionsForDDO,
    acceptAllSubmissionsForLine,
    acceptAllSubmissionsForScheme,
    addBcoNewBudgetLine,
    applySystemEstimateAtBCOLevel,
    chooseBcoDDO,
    chooseBcoScheme,
    chooseBcoSchemeForReview,
    discardDDOSubmission,
    editDDOSubmission,
    hydrateBcoBudgetExpenditure,
    injectSystemSubmissionForDDO,
    loadBcoAllDDOs,
    loadBcoSchemes,
    loadBcoSchemeWorkspace,
    persistBcoDraft,
    removeBcoNewBudgetLine,
    resetBcoBudgetExpenditure,
    resetBcoConsolidatedLineDraft,
    resetDDOSubmissionEdits,
    selectBcoBudgetExpenditureState,
    selectBcoCanSubmit,
    selectBcoRows,
    selectBcoSchemeStats,
    selectBcoTotals,
    setBcoConsolidatedLineDraft,
    setBcoViewMode,
    setCeilingBreach,
    setCommitteeCapBreach,
    setSchemePlanning,
    setShareAllocation,
    setSubmissionDecision,
    submitBcoToVerifier,
} from '@/store/processes/budgetEstimation';
import {
    buildBudgetHeadFromHoA,
    generateSystemEstimateFor,
    getAccountNatureFromMajorHead,
    NEW_BUDGET_LINE_TOKEN_AMOUNT,
} from '@/features/budget-expenditure/data/bcoCreatorMocks';

const BCO_LOCAL_STORAGE_PREFIX = 'bco-budget-expenditure';

const PERSISTED_KEYS = [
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

/**
 * Hook centralising all BCO Creator data flows.
 *
 * Owns:
 *  - Hydration from localStorage on mount; persistence on slice changes.
 *  - Scheme list + per-scheme workspace fetch.
 *  - Memoised data shapes for views (scheme list / DDO list / submissions-by-line).
 *  - Side-effects for the BCO Creator (system generation, accept-bulk, add-line, etc.).
 *  - Toast messaging for save / submit.
 */
export function useBcoCreatorWorkspace() {
    const dispatch = useAppDispatch();

    const persistenceKey = `${BCO_LOCAL_STORAGE_PREFIX}:v1`;

    const state = useAppSelector(selectBcoBudgetExpenditureState);
    const rows = useAppSelector(selectBcoRows);
    const totals = useAppSelector(selectBcoTotals);
    const stats = useAppSelector(selectBcoSchemeStats);
    const { canSubmit, reason: submitBlockReason } = useAppSelector(selectBcoCanSubmit);

    useEffect(() => {
        dispatch(resetBcoBudgetExpenditure());
        try {
            const raw = localStorage.getItem(persistenceKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                dispatch(hydrateBcoBudgetExpenditure(parsed));
            }
        } catch {
            // Ignore malformed persisted state.
        }
        // Load all DDOs (scheme-independent) for the Step 1 list,
        // and load the schemes list for the Step 2 scheme selector.
        dispatch(loadBcoAllDDOs());
        dispatch(loadBcoSchemes());
    }, [dispatch, persistenceKey]);

    useEffect(() => {
        const slim = {};
        PERSISTED_KEYS.forEach((k) => {
            slim[k] = state[k];
        });
        try {
            localStorage.setItem(persistenceKey, JSON.stringify(slim));
        } catch {
            // Storage may be unavailable (incognito, quota); not fatal.
        }
    }, [
        state.selectedSchemeCode,
        state.selectedDDOCode,
        state.viewMode,
        state.decisionsBySubmissionId,
        state.editsBySubmissionId,
        state.consolidatedDraftByLineId,
        state.newBudgetLinesByScheme,
        state.schemePlanningByScheme,
        state.shareAllocationByScheme,
        state.ceilingBreachByScheme,
        state.committeeCapBreachByScheme,
        persistenceKey,
        state,
    ]);

    useEffect(() => {
        if (!state.selectedSchemeCode) return;
        dispatch(loadBcoSchemeWorkspace(state.selectedSchemeCode));
    }, [dispatch, state.selectedSchemeCode]);

    // ─── Derived shapes ────────────────────────────────────────────────────

    const submissionsByLine = useMemo(() => {
        const map = {};
        (state.submissions || []).forEach((s) => {
            if (!map[s.budgetLineItemId]) map[s.budgetLineItemId] = [];
            map[s.budgetLineItemId].push(s);
        });
        return map;
    }, [state.submissions]);

    const submissionsByDDO = useMemo(() => {
        const map = {};
        (state.submissions || []).forEach((s) => {
            if (!map[s.ddoCode]) map[s.ddoCode] = [];
            map[s.ddoCode].push(s);
        });
        return map;
    }, [state.submissions]);

    const ddoListEnriched = useMemo(() => {
        return (state.assignedDDOs || []).map((d) => {
            const subs = submissionsByDDO[d.code] || [];
            return {
                ...d,
                submissions: subs,
                actualStatus:
                    subs.length === 0
                        ? 'not_submitted'
                        : subs.every((s) => state.decisionsBySubmissionId[s.id] === 'accepted')
                          ? 'accepted'
                          : subs.some((s) => s.submissionSource === 'system')
                            ? 'system_generated'
                            : 'submitted',
            };
        });
    }, [state.assignedDDOs, submissionsByDDO, state.decisionsBySubmissionId]);

    const planning = state.schemePlanningByScheme?.[state.selectedSchemeCode] || {};
    const share = state.shareAllocationByScheme?.[state.selectedSchemeCode] || {};
    const ceilingBreach = state.ceilingBreachByScheme?.[state.selectedSchemeCode] || {};
    const committeeCapBreach = state.committeeCapBreachByScheme?.[state.selectedSchemeCode] || {};

    // ─── Actions ──────────────────────────────────────────────────────────

    const onSchemeSelect = useCallback(
        (schemeCode) => dispatch(chooseBcoScheme(schemeCode)),
        [dispatch]
    );

    // Used in Step 2: selects scheme WITHOUT clearing the selected DDO.
    const onSchemeSelectForDDO = useCallback(
        (schemeCode) => dispatch(chooseBcoSchemeForReview(schemeCode)),
        [dispatch]
    );

    const onDDOSelect = useCallback(
        (ddoCode) => dispatch(chooseBcoDDO(ddoCode)),
        [dispatch]
    );

    const onViewModeChange = useCallback(
        (viewMode) => dispatch(setBcoViewMode(viewMode)),
        [dispatch]
    );

    const onSetSubmissionDecision = useCallback(
        (submissionId, decision) =>
            dispatch(setSubmissionDecision({ submissionId, decision })),
        [dispatch]
    );

    const onAcceptAllForLine = useCallback(
        (lineId) => dispatch(acceptAllSubmissionsForLine({ lineId })),
        [dispatch]
    );

    const onAcceptAllForDDO = useCallback(
        (ddoCode) => dispatch(acceptAllSubmissionsForDDO({ ddoCode })),
        [dispatch]
    );

    const onAcceptAllForScheme = useCallback(
        () => dispatch(acceptAllSubmissionsForScheme()),
        [dispatch]
    );

    const onEditSubmission = useCallback(
        (submissionId, patch) => dispatch(editDDOSubmission({ submissionId, patch })),
        [dispatch]
    );

    const onResetSubmissionEdits = useCallback(
        (submissionId) => dispatch(resetDDOSubmissionEdits({ submissionId })),
        [dispatch]
    );

    const onDiscardSubmission = useCallback(
        (submissionId) => dispatch(discardDDOSubmission({ submissionId })),
        [dispatch]
    );

    const onGenerateForDDO = useCallback(
        ({ ddoCode, ddoName, lineId }) => {
            const generated = generateSystemEstimateFor({ lineId, ddoCode });
            dispatch(
                injectSystemSubmissionForDDO({
                    ddoCode,
                    ddoName,
                    lineId,
                    schemeCode: state.selectedSchemeCode,
                    generated,
                })
            );
            toast.success('System estimate generated', {
                description: `For ${ddoName} on line ${lineId}.`,
            });
        },
        [dispatch, state.selectedSchemeCode]
    );

    const onSetConsolidatedLine = useCallback(
        (lineId, patch) =>
            dispatch(setBcoConsolidatedLineDraft({ lineId, patch, source: 'manual' })),
        [dispatch]
    );

    const onResetConsolidatedLine = useCallback(
        (lineId) => dispatch(resetBcoConsolidatedLineDraft({ lineId })),
        [dispatch]
    );

    const onGenerateAtBCOLevel = useCallback(
        (lineId) => {
            const generated = generateSystemEstimateFor({ lineId });
            dispatch(applySystemEstimateAtBCOLevel({ lineId, generated }));
            toast.success('System estimate applied at BCO level', {
                description: `Line ${lineId} populated with system-generated figures.`,
            });
        },
        [dispatch]
    );

    const onAddNewBudgetLine = useCallback(
        (hoa) => {
            if (!state.selectedSchemeCode) {
                toast.error('Select a scheme first');
                return;
            }
            const id = `BCO_NEW_${hoa.id}_${Date.now()}`;
            const nature = getAccountNatureFromMajorHead(hoa.majorHead);
            const newLine = {
                id,
                budgetHead: buildBudgetHeadFromHoA(hoa),
                hoaId: hoa.id,
                schemeNomenclature: hoa.description,
                scheme: `(${hoa.schemeCode}) ${hoa.description}`,
                majorHead: hoa.majorHead,
                subMajorHead: hoa.subMajorHead,
                minorHead: hoa.minorHead,
                segmentHead: hoa.segmentHead,
                objectHead: hoa.objectHead,
                detailHead: hoa.detailHead,
                chargedOrVoted: hoa.chargedOrVoted === 'C' ? 'Charged' : 'Voted',
                nature: nature.label,
                natureKind: nature.kind,
                tokenAmount: NEW_BUDGET_LINE_TOKEN_AMOUNT,
                isNew: true,
                source: 'bco',
                createdAt: new Date().toISOString(),
            };
            dispatch(addBcoNewBudgetLine({ schemeCode: state.selectedSchemeCode, line: newLine }));
            dispatch(
                setBcoConsolidatedLineDraft({
                    lineId: id,
                    patch: {
                        re: NEW_BUDGET_LINE_TOKEN_AMOUNT,
                        be1: NEW_BUDGET_LINE_TOKEN_AMOUNT,
                        be2: NEW_BUDGET_LINE_TOKEN_AMOUNT,
                        be3: NEW_BUDGET_LINE_TOKEN_AMOUNT,
                        remarks: 'New budget line opened by BCO with token amount.',
                    },
                    source: 'manual',
                })
            );
            toast.success('New budget line opened', {
                description: `${nature.label} • Token ₹${NEW_BUDGET_LINE_TOKEN_AMOUNT} (Thousands)`,
            });
        },
        [dispatch, state.selectedSchemeCode]
    );

    const onRemoveNewBudgetLine = useCallback(
        (lineId) =>
            dispatch(
                removeBcoNewBudgetLine({ schemeCode: state.selectedSchemeCode, lineId })
            ),
        [dispatch, state.selectedSchemeCode]
    );

    const onPatchPlanning = useCallback(
        (patch) =>
            dispatch(setSchemePlanning({ schemeCode: state.selectedSchemeCode, patch })),
        [dispatch, state.selectedSchemeCode]
    );

    const onPatchShare = useCallback(
        (patch) =>
            dispatch(setShareAllocation({ schemeCode: state.selectedSchemeCode, patch })),
        [dispatch, state.selectedSchemeCode]
    );

    const onPatchCeilingBreach = useCallback(
        (patch) =>
            dispatch(setCeilingBreach({ schemeCode: state.selectedSchemeCode, patch })),
        [dispatch, state.selectedSchemeCode]
    );

    const onPatchCommitteeCapBreach = useCallback(
        (patch) =>
            dispatch(setCommitteeCapBreach({ schemeCode: state.selectedSchemeCode, patch })),
        [dispatch, state.selectedSchemeCode]
    );

    const onSaveDraft = useCallback(() => {
        if (!state.selectedSchemeCode) {
            toast.error('Select a scheme first');
            return;
        }
        dispatch(
            persistBcoDraft({
                schemeCode: state.selectedSchemeCode,
                decisionsBySubmissionId: state.decisionsBySubmissionId,
                editsBySubmissionId: state.editsBySubmissionId,
                consolidatedDraftByLineId: state.consolidatedDraftByLineId,
                newBudgetLines: state.newBudgetLinesByScheme[state.selectedSchemeCode] || [],
                planning,
                share,
                ceilingBreach,
                committeeCapBreach,
            })
        )
            .unwrap()
            .then(() => toast.success('BCO draft saved'))
            .catch((e) => toast.error('Save failed', { description: String(e?.message || e) }));
    }, [
        dispatch,
        state.selectedSchemeCode,
        state.decisionsBySubmissionId,
        state.editsBySubmissionId,
        state.consolidatedDraftByLineId,
        state.newBudgetLinesByScheme,
        planning,
        share,
        ceilingBreach,
        committeeCapBreach,
    ]);

    const onSubmit = useCallback(() => {
        if (!canSubmit) {
            toast.error('Submission blocked', { description: submitBlockReason });
            return;
        }
        dispatch(
            submitBcoToVerifier({
                schemeCode: state.selectedSchemeCode,
                consolidatedRows: rows,
                planning,
                share,
                ceilingBreach,
                committeeCapBreach,
                totals,
            })
        )
            .unwrap()
            .then(() => toast.success('Submitted to BCO Verifier'))
            .catch((e) => toast.error('Submit failed', { description: String(e?.message || e) }));
    }, [
        dispatch,
        canSubmit,
        submitBlockReason,
        state.selectedSchemeCode,
        rows,
        planning,
        share,
        ceilingBreach,
        committeeCapBreach,
        totals,
    ]);

    return {
        // Slice state
        state,
        rows,
        totals,
        stats,
        canSubmit,
        submitBlockReason,

        // Derived
        submissionsByLine,
        submissionsByDDO,
        ddoListEnriched,
        allDDOs: state.allDDOs || [],
        allDDOsStatus: state.allDDOsStatus || 'idle',
        planning,
        share,
        ceilingBreach,
        committeeCapBreach,

        // Actions
        onSchemeSelect,
        onSchemeSelectForDDO,
        onDDOSelect,
        onViewModeChange,
        onSetSubmissionDecision,
        onAcceptAllForLine,
        onAcceptAllForDDO,
        onAcceptAllForScheme,
        onEditSubmission,
        onResetSubmissionEdits,
        onDiscardSubmission,
        onGenerateForDDO,
        onSetConsolidatedLine,
        onResetConsolidatedLine,
        onGenerateAtBCOLevel,
        onAddNewBudgetLine,
        onRemoveNewBudgetLine,
        onPatchPlanning,
        onPatchShare,
        onPatchCeilingBreach,
        onPatchCommitteeCapBreach,
        onSaveDraft,
        onSubmit,
    };
}
