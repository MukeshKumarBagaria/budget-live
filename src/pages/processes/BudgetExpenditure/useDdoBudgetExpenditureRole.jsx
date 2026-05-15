import { useCallback, useEffect, useState } from 'react';
import { toast } from 'sonner';
import { LayoutGrid, Table2 } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store';
import { Button } from '@/features/budget-expenditure/components/primitives';
import { cn } from '@/lib/utils';
import {
    chooseScheme,
    hydrateDdoBudgetExpenditure,
    loadDdoSchemes,
    loadDdoSchemeWorkspace,
    patchLineDraft,
    persistDdoLineDraft,
    submitDdoWorkspace,
    selectDdoBudgetExpenditureMergedEstimations,
    selectDdoBudgetExpenditureFilledSchemesSet,
    selectDdoBudgetExpenditureState,
    resetDdoBudgetExpenditure,
} from '@/store/processes/budgetEstimation';

export function DdoViewModeToggle({ viewMode, setViewMode }) {
    return (
        <div className="bg-slate-100 rounded-lg p-1 flex gap-1">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('grid')}
                className={cn(
                    'gap-2 px-3 h-8',
                    viewMode === 'grid'
                        ? 'bg-white text-blue-700 shadow-sm hover:bg-white'
                        : 'text-slate-600 hover:bg-slate-200'
                )}
            >
                <LayoutGrid size={16} />
                <span>Card View</span>
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('table')}
                className={cn(
                    'gap-2 px-3 h-8',
                    viewMode === 'table'
                        ? 'bg-white text-blue-700 shadow-sm hover:bg-white'
                        : 'text-slate-600 hover:bg-slate-200'
                )}
            >
                <Table2 size={16} />
                <span>Table View</span>
            </Button>
        </div>
    );
}

const DDO_LOCAL_STORAGE_PREFIX = 'ddo-budget-expenditure';

/**
 * Shared data layer for DDO budget expenditure (creator / verifier / approver).
 * Resets slice on mount so each role loads a fresh workspace; fetches scheme list
 * and per-scheme data for the given `role` (verifier/approver receive creator-submitted figures from the API/mock).
 *
 * @param {'creator' | 'verifier' | 'approver'} role
 */
export function useDdoBudgetExpenditureRole(role) {
    const dispatch = useAppDispatch();
    const [viewMode, setViewMode] = useState('table');

    const {
        schemes,
        schemesLoadStatus,
        schemesError,
        selectedSchemeCode,
        budgetLines,
        workspaceLoadStatus,
        workspaceError,
        schemeDraftsByCode,
        schemeLineCompletionByCode,
    } = useAppSelector(selectDdoBudgetExpenditureState);

    const mergedEstimations = useAppSelector(selectDdoBudgetExpenditureMergedEstimations);
    const filledSchemes = useAppSelector(selectDdoBudgetExpenditureFilledSchemesSet);
    const persistenceKey = `${DDO_LOCAL_STORAGE_PREFIX}:${role}:v1`;

    useEffect(() => {
        dispatch(resetDdoBudgetExpenditure());
        try {
            const raw = localStorage.getItem(persistenceKey);
            if (raw) {
                const parsed = JSON.parse(raw);
                dispatch(hydrateDdoBudgetExpenditure(parsed));
            }
        } catch {
            // Ignore malformed persisted state and continue with a clean session.
        }
        dispatch(loadDdoSchemes());
    }, [dispatch, role, persistenceKey]);

    useEffect(() => {
        const payload = {
            selectedSchemeCode,
            filledSchemeCodes: Array.from(filledSchemes),
            schemeDraftsByCode,
            schemeLineCompletionByCode,
        };
        try {
            localStorage.setItem(persistenceKey, JSON.stringify(payload));
        } catch {
            // Storage quota / private mode issues should not break the form flow.
        }
    }, [
        selectedSchemeCode,
        filledSchemes,
        schemeDraftsByCode,
        schemeLineCompletionByCode,
        persistenceKey,
    ]);

    useEffect(() => {
        if (!selectedSchemeCode) return;
        dispatch(loadDdoSchemeWorkspace({ schemeCode: selectedSchemeCode, role }));
    }, [dispatch, selectedSchemeCode, role]);

    const handleSchemeSelect = useCallback(
        (schemeCode) => {
            dispatch(
                chooseScheme({
                    schemeCode,
                    previousSchemeCode: selectedSchemeCode ?? undefined,
                })
            );
        },
        [dispatch, selectedSchemeCode]
    );

    const onEstimationFieldChange = useCallback(
        (lineId, field, value) => {
            dispatch(
                patchLineDraft({
                    lineId,
                    patch: { [field]: value },
                    schemeCode: selectedSchemeCode,
                })
            );
        },
        [dispatch, selectedSchemeCode]
    );

    const onSaveLineDraft = useCallback(
        (lineId, payload) => {
            dispatch(persistDdoLineDraft({ budgetLineItemId: lineId, payload }))
                .unwrap()
                .then(() => {
                    toast.success('Draft saved', { description: 'Synced with server (or mock).' });
                })
                .catch((err) => {
                    const msg =
                        typeof err === 'object' && err !== null && 'message' in err
                            ? err.message
                            : String(err);
                    toast.error('Save failed', { description: msg });
                });
        },
        [dispatch]
    );

    const onBatchSubmit = useCallback(() => {
        if (!selectedSchemeCode) return;
        if (role === 'creator') {
            const allSchemesComplete =
                Array.isArray(schemes) &&
                schemes.length > 0 &&
                schemes.every((scheme) => {
                    const required = Number(scheme?.budgetLineCount || 0);
                    if (required <= 0) return false;
                    const doneCount = Object.values(
                        schemeLineCompletionByCode?.[scheme.code] || {}
                    ).filter(Boolean).length;
                    return doneCount >= required;
                });
            if (!allSchemesComplete) {
                toast.error('Complete all assigned schemes first', {
                    description:
                        'Fill mandatory fields for all budget lines in every assigned scheme before submitting to verifier.',
                });
                return false;
            }
        }
        dispatch(
            submitDdoWorkspace({
                schemeCode: selectedSchemeCode,
                estimationIds: mergedEstimations.map((e) => e.id),
                estimations: mergedEstimations,
                workspaceRole: role,
            })
        )
            .unwrap()
            .then(() => {})
            .catch((err) => {
                toast.error('Submit failed', { description: String(err?.message || err) });
            });
        return true;
    }, [dispatch, mergedEstimations, selectedSchemeCode, role, schemes, schemeLineCompletionByCode]);

    const canSubmitAllSchemes =
        role !== 'creator' ||
        (Array.isArray(schemes) &&
            schemes.length > 0 &&
            schemes.every((scheme) => {
                const required = Number(scheme?.budgetLineCount || 0);
                if (required <= 0) return false;
                const doneCount = Object.values(
                    schemeLineCompletionByCode?.[scheme.code] || {}
                ).filter(Boolean).length;
                return doneCount >= required;
            }));
    const submitBlockReason =
        role === 'creator' && !canSubmitAllSchemes
            ? 'Complete all assigned schemes and their budget lines before final submit.'
            : '';

    return {
        viewMode,
        setViewMode,
        schemes,
        schemesLoadStatus,
        schemesError,
        selectedSchemeCode,
        budgetLines,
        workspaceLoadStatus,
        workspaceError,
        mergedEstimations,
        filledSchemes,
        handleSchemeSelect,
        onEstimationFieldChange,
        onSaveLineDraft,
        onBatchSubmit,
        canSubmitAllSchemes,
        submitBlockReason,
    };
}
