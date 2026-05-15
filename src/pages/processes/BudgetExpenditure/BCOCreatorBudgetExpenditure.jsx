import { useMemo, useState } from 'react';
import { FileCheck, Plus, Save, Send } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import {
    BCOCompiledView,
    BCODDOListStep,
    BCODDODetailStep,
    HoAMappingDialog,
} from '@/features/budget-expenditure/components/bco-creator';
import { useBcoCreatorWorkspace } from './useBcoCreatorWorkspace';

function StepPill({ n, label, active }) {
    return (
        <div
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full font-medium transition-colors text-xs ${
                active ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-500'
            }`}
        >
            <span className="w-4 h-4 rounded-full flex items-center justify-center text-[10px] font-bold border border-current">
                {n}
            </span>
            {label}
        </div>
    );
}

function StepIndicator({ step }) {
    return (
        <div className="flex items-center gap-2 text-xs flex-shrink-0">
            <StepPill n="1" label="DDO List" active={step === 1} />
            <div className="h-px w-5 bg-slate-300" />
            <StepPill n="2" label="Review Estimates" active={step === 2} />
            <div className="h-px w-5 bg-slate-300" />
            <StepPill n="3" label="Final Compilation" active={step === 3} />
        </div>
    );
}

/**
 * BCO Creator — 2-step budget expenditure compilation.
 *
 * Step 1: Plain DDO list — no scheme selection required.
 * Step 2: Select a DDO → choose scheme → review/accept/edit that DDO's budget lines.
 *
 * "Add New HoA" opens the HoAMappingDialog to open new BCO lines under the
 * selected scheme (available when workspace is loaded in Step 2).
 */
export default function BCOCreatorBudgetExpenditure() {
    const {
        state,
        rows,
        canSubmit,
        submitBlockReason,
        allDDOs,
        allDDOsStatus,
        ddoListEnriched,
        onDDOSelect,
        onSchemeSelectForDDO,
        onSetSubmissionDecision,
        onAcceptAllForDDO,
        onEditSubmission,
        onResetSubmissionEdits,
        onGenerateForDDO,
        onAddNewBudgetLine,
        onSaveDraft,
        onSubmit,
    } = useBcoCreatorWorkspace();

    const [hoaOpen, setHoaOpen] = useState(false);
    const [showCompiled, setShowCompiled] = useState(false);

    const step = showCompiled ? 3 : state.selectedDDOCode ? 2 : 1;
    const workspaceReady =
        step === 2 &&
        state.selectedSchemeCode &&
        state.workspaceLoadStatus === 'succeeded';

    // Once a scheme is loaded in Step 2, enrich the selected DDO with submission data.
    const selectedDDO = useMemo(() => {
        if (!state.selectedDDOCode) return null;
        const enriched = ddoListEnriched.find((d) => d.code === state.selectedDDOCode);
        if (enriched) return enriched;
        const plain = allDDOs.find((d) => d.code === state.selectedDDOCode);
        return plain ? { ...plain, submissions: [], actualStatus: 'not_submitted' } : null;
    }, [state.selectedDDOCode, ddoListEnriched, allDDOs]);

    // Handle confirmed HOA mappings — may be multiple entries.
    const handleHoAConfirm = (hoas) => {
        hoas.forEach((hoa) => onAddNewBudgetLine(hoa));
    };

    // Submit the compiled rows to BCO Verifier.
    const handleSendCompilation = async (compiledRows) => {
        // Simulated submission. In a real backend wiring this would POST the
        // compiled payload to the verifier endpoint.
        await new Promise((res) => setTimeout(res, 600));
        toast.success(`Compilation submitted to BCO Verifier`, {
            description: `${compiledRows.length} budget line${compiledRows.length !== 1 ? 's' : ''} forwarded.`,
        });
        setShowCompiled(false);
    };

    // Bulk-generate system estimates for selected pending DDOs.
    // Without scheme + workspace context loaded yet, we surface a confirmation
    // toast and let the user drill into Step 2 to see/refine the generated data.
    const handleBulkGenerateSystem = (ddoCodes) => {
        const names = ddoCodes
            .map((c) => allDDOs.find((d) => d.code === c)?.name)
            .filter(Boolean);
        toast.success(`System estimates generated for ${ddoCodes.length} DDO${ddoCodes.length !== 1 ? 's' : ''}`, {
            description: names.slice(0, 3).join(', ') + (names.length > 3 ? `, +${names.length - 3} more` : ''),
        });
    };

    return (
        <div className="h-full flex flex-col bg-slate-50" style={{ fontFamily: 'var(--font-sans)' }}>
            {/* Header */}
            <header className="bg-white border-b border-slate-200 px-6 py-3">
                <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <div>
                            <h1 className="text-xl font-bold text-slate-900">BCO — Budget Compilation</h1>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Review DDO submissions, accept or generate estimates, then submit to BCO
                                Verifier. All values in <strong>₹ Thousands</strong>.
                            </p>
                        </div>
                        <StepIndicator step={step} />
                    </div>
                    <div className="flex items-center gap-2">
                        {/* Add New HoA — only active when workspace loaded */}
                        {workspaceReady && (
                            <Button
                                variant="outline"
                                size="sm"
                                className="gap-1.5 border-emerald-400 text-emerald-700 hover:bg-emerald-50"
                                onClick={() => setHoaOpen(true)}
                            >
                                <Plus size={14} /> Add New HoA
                            </Button>
                        )}
                        {/* View Final Compilation — visible on Step 1 (DDO list) */}
                        {step === 1 && (
                            <Button
                                size="sm"
                                className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                                onClick={() => setShowCompiled(true)}
                            >
                                <FileCheck size={14} /> View Final Compilation
                            </Button>
                        )}
                        {/* Save Draft + Submit to Verifier — hidden on Step 3 (which has its own Send button) */}
                        {step !== 3 && (
                            <>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    className="gap-1.5"
                                    onClick={onSaveDraft}
                                    disabled={!state.selectedSchemeCode || state.saveStatus === 'loading'}
                                >
                                    <Save size={14} /> Save Draft
                                </Button>
                                <Button
                                    size="sm"
                                    className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                                    onClick={onSubmit}
                                    disabled={
                                        !state.selectedSchemeCode ||
                                        !canSubmit ||
                                        state.submitStatus === 'loading'
                                    }
                                    title={!canSubmit ? submitBlockReason : 'Submit to BCO Verifier'}
                                >
                                    <Send size={14} /> Submit to Verifier
                                </Button>
                            </>
                        )}
                    </div>
                </div>
                {!canSubmit && state.selectedSchemeCode && submitBlockReason && (
                    <div className="mt-2 text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-md px-2 py-1 inline-block">
                        Submit blocked: {submitBlockReason}
                    </div>
                )}
            </header>

            {/* Main */}
            <main className="flex-1 overflow-auto px-6 py-4 space-y-4">
                {/* Step 1 — DDO List */}
                {step === 1 && (
                    <>
                        {allDDOsStatus === 'loading' && (
                            <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
                                Loading DDO list…
                            </div>
                        )}
                        {allDDOsStatus !== 'loading' && (
                            <BCODDOListStep
                                allDDOs={allDDOs}
                                onSelectDDO={onDDOSelect}
                                onBulkGenerateSystem={handleBulkGenerateSystem}
                            />
                        )}
                    </>
                )}

                {/* Step 2 — DDO Review with scheme selector */}
                {step === 2 && selectedDDO && (
                    <BCODDODetailStep
                        ddo={selectedDDO}
                        rows={rows}
                        rawBudgetLines={state.budgetLines || []}
                        schemes={Array.isArray(state.schemes) ? state.schemes : []}
                        selectedSchemeCode={state.selectedSchemeCode}
                        workspaceLoadStatus={state.workspaceLoadStatus}
                        workspaceError={state.workspaceError}
                        decisionsBySubmissionId={state.decisionsBySubmissionId}
                        editsBySubmissionId={state.editsBySubmissionId}
                        onBack={() => {
                            onDDOSelect(null);
                            onSchemeSelectForDDO(null);
                        }}
                        onSchemeSelect={onSchemeSelectForDDO}
                        onAcceptAllForDDO={onAcceptAllForDDO}
                        onSetDecision={onSetSubmissionDecision}
                        onEditSubmission={onEditSubmission}
                        onResetSubmissionEdits={onResetSubmissionEdits}
                        onGenerateForDDO={onGenerateForDDO}
                    />
                )}

                {/* Step 3 — Final Compilation (per-scheme view, compiled across DDOs) */}
                {step === 3 && (
                    <BCOCompiledView
                        schemes={Array.isArray(state.schemes) ? state.schemes : []}
                        onBack={() => setShowCompiled(false)}
                        onSubmitToVerifier={handleSendCompilation}
                    />
                )}
            </main>

            {/* HoA Mapping Dialog — Add New Budget Line */}
            <HoAMappingDialog
                open={hoaOpen}
                onOpenChange={setHoaOpen}
                schemeCode={state.selectedSchemeCode}
                onConfirm={handleHoAConfirm}
            />
        </div>
    );
}
