import { Zap } from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { BCODDOSubmissionRow } from './BCODDOSubmissionRow';

/**
 * Content rendered when a Budget Line row is expanded:
 *  - All DDO submissions (with inline accept/reject/edit).
 *  - The non-submitted DDOs (each with a "Generate" button to inject a system estimate).
 */
export function BCOLineExpandedPanel({
    lineId,
    submissions,
    assignedDDOs,
    decisionsBySubmissionId,
    editsBySubmissionId,
    onSetDecision,
    onEditSubmission,
    onResetSubmissionEdits,
    onDiscardSubmission,
    onGenerateForDDO,
}) {
    const submittedDDOCodes = new Set((submissions || []).map((s) => s.ddoCode));
    const nonSubmittedDDOs = (assignedDDOs || []).filter((d) => !submittedDDOCodes.has(d.code));

    return (
        <div className="bg-slate-50 px-4 py-3">
            <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                <table className="w-full text-xs">
                    <thead className="bg-slate-100 text-slate-700">
                        <tr>
                            <th className="px-2 py-1.5 text-left">DDO</th>
                            <th className="px-2 py-1.5 text-right w-[90px]">RE</th>
                            <th className="px-2 py-1.5 text-right w-[90px]">BE1</th>
                            <th className="px-2 py-1.5 text-right w-[90px]">BE2</th>
                            <th className="px-2 py-1.5 text-right w-[90px]">BE3</th>
                            <th className="px-2 py-1.5 text-center w-[110px]">Decision</th>
                            <th className="px-2 py-1.5 text-center w-[160px]">Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {(submissions || []).map((s) => (
                            <BCODDOSubmissionRow
                                key={s.id}
                                submission={s}
                                decision={decisionsBySubmissionId[s.id] || 'pending'}
                                edits={editsBySubmissionId[s.id]}
                                onSetDecision={onSetDecision}
                                onEdit={onEditSubmission}
                                onResetEdits={onResetSubmissionEdits}
                                onDiscard={onDiscardSubmission}
                            />
                        ))}
                        {nonSubmittedDDOs.length > 0 && (
                            <tr className="bg-slate-50">
                                <td
                                    colSpan={7}
                                    className="px-2 py-1.5 text-[11px] text-slate-500 uppercase tracking-wide font-semibold"
                                >
                                    Non-Submitted DDOs
                                </td>
                            </tr>
                        )}
                        {nonSubmittedDDOs.map((d) => (
                            <tr key={d.code} className="border-t border-slate-200">
                                <td className="px-2 py-1.5">
                                    <div className="font-medium text-slate-700 text-xs">{d.name}</div>
                                    <div className="text-[10px] text-slate-500">{d.code}</div>
                                </td>
                                <td
                                    colSpan={4}
                                    className="px-2 py-1.5 text-center text-[11px] text-slate-500 italic"
                                >
                                    No submission received
                                </td>
                                <td className="px-2 py-1.5 text-center">
                                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                                        Not Submitted
                                    </span>
                                </td>
                                <td className="px-2 py-1.5 text-center">
                                    <Button
                                        size="sm"
                                        variant="ghost"
                                        className="h-6 px-2 text-violet-700 hover:bg-violet-50"
                                        onClick={() =>
                                            onGenerateForDDO({
                                                ddoCode: d.code,
                                                ddoName: d.name,
                                                lineId,
                                            })
                                        }
                                        title="Generate system estimate for this DDO"
                                    >
                                        <Zap size={12} className="mr-1" />
                                        Generate
                                    </Button>
                                </td>
                            </tr>
                        ))}
                        {submissions.length === 0 && nonSubmittedDDOs.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-2 py-3 text-center text-slate-500 italic"
                                >
                                    No DDO submissions and no assigned DDOs.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
