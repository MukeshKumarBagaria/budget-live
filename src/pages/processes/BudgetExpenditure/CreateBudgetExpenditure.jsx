import { SmartBudgetGrid, TableBudgetGrid } from '@/features/budget-expenditure';
import { DdoViewModeToggle, useDdoBudgetExpenditureRole } from './useDdoBudgetExpenditureRole.jsx';

export default function CreateBudgetExpenditure() {
    const {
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
    } = useDdoBudgetExpenditureRole('creator');

    const toggle = <DdoViewModeToggle viewMode={viewMode} setViewMode={setViewMode} />;

    const isLoadingWorkspace = workspaceLoadStatus === 'loading';
    const isLoadingSchemes = schemesLoadStatus === 'loading' && schemes.length === 0;
    const gridError = workspaceError;

    if (schemesLoadStatus === 'failed' && schemes.length === 0) {
        return (
            <div className="p-8 text-center text-red-700">
                <p className="font-medium">Could not load schemes</p>
                <p className="text-sm mt-1">{schemesError}</p>
            </div>
        );
    }

    return (
        <>
            {isLoadingSchemes ? (
                <div className="flex items-center justify-center min-h-[40vh] text-slate-600">
                    <div className="text-center">
                        <div className="h-10 w-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                        <p className="font-medium">Loading schemes…</p>
                    </div>
                </div>
            ) : null}
            {!isLoadingSchemes &&
                (viewMode === 'grid' ? (
                    <SmartBudgetGrid
                        role="creator"
                        items={budgetLines}
                        estimations={mergedEstimations}
                        viewToggle={toggle}
                        schemes={schemes}
                        selectedScheme={selectedSchemeCode}
                        filledSchemes={filledSchemes}
                        onSchemeSelect={handleSchemeSelect}
                        onEstimationFieldChange={onEstimationFieldChange}
                        onSaveLineDraft={onSaveLineDraft}
                        onBatchSubmit={onBatchSubmit}
                        canSubmitAllSchemes={canSubmitAllSchemes}
                        submitBlockReason={submitBlockReason}
                        isLoadingWorkspace={isLoadingWorkspace}
                        workspaceError={gridError}
                    />
                ) : (
                    <TableBudgetGrid
                        role="creator"
                        items={budgetLines}
                        estimations={mergedEstimations}
                        viewToggle={toggle}
                        schemes={schemes}
                        selectedScheme={selectedSchemeCode}
                        filledSchemes={filledSchemes}
                        onSchemeSelect={handleSchemeSelect}
                        onEstimationFieldChange={onEstimationFieldChange}
                        onBatchSubmit={onBatchSubmit}
                        canSubmitAllSchemes={canSubmitAllSchemes}
                        submitBlockReason={submitBlockReason}
                        isLoadingWorkspace={isLoadingWorkspace}
                        workspaceError={gridError}
                    />
                ))}
        </>
    );
}
