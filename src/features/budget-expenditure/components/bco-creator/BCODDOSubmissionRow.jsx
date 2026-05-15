import { useState } from 'react';
import { Check, Edit3, RotateCcw, Save, X } from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { BCOSubmissionBadge } from './BCOSubmissionBadge';

/**
 * Single DDO submission row. Supports inline edit, accept/reject/discard.
 *
 * Numbers are kept in Thousands.
 */
export function BCODDOSubmissionRow({
    submission,
    decision,
    edits,
    onSetDecision,
    onEdit,
    onResetEdits,
    onDiscard,
}) {
    const [isEditing, setIsEditing] = useState(false);
    const [draft, setDraft] = useState({
        re: edits?.re ?? submission.reviseEstimateCY,
        be1: edits?.be1 ?? submission.budgetEstimateNextYear,
        be2: edits?.be2 ?? submission.forwardEstimateY2,
        be3: edits?.be3 ?? submission.forwardEstimateY3,
        remarks: edits?.remarks || '',
    });

    const isSystem = submission.submissionSource === 'system';
    const effective = {
        re: edits?.re ?? submission.reviseEstimateCY,
        be1: edits?.be1 ?? submission.budgetEstimateNextYear,
        be2: edits?.be2 ?? submission.forwardEstimateY2,
        be3: edits?.be3 ?? submission.forwardEstimateY3,
    };

    const startEdit = () => {
        setDraft({
            re: effective.re,
            be1: effective.be1,
            be2: effective.be2,
            be3: effective.be3,
            remarks: edits?.remarks || '',
        });
        setIsEditing(true);
    };
    const saveEdit = () => {
        onEdit(submission.id, draft);
        setIsEditing(false);
    };

    return (
        <tr className="border-t border-slate-200 hover:bg-white/40">
            <td className="px-2 py-1.5">
                <div className="font-medium text-slate-800 text-xs">{submission.ddoName}</div>
                <div className="text-[10px] text-slate-500 flex items-center gap-1">
                    {submission.ddoCode}
                    {isSystem && <span className="text-violet-600">• System</span>}
                </div>
            </td>
            {isEditing ? (
                <>
                    {['re', 'be1', 'be2', 'be3'].map((k) => (
                        <td key={k} className="px-1 py-1">
                            <Input
                                type="number"
                                value={draft[k]}
                                onChange={(e) => setDraft({ ...draft, [k]: Number(e.target.value || 0) })}
                                className="h-7 text-right text-xs"
                            />
                        </td>
                    ))}
                </>
            ) : (
                <>
                    <td className="px-2 py-1.5 text-right font-mono text-xs">{Number(effective.re).toLocaleString('en-IN')}</td>
                    <td className="px-2 py-1.5 text-right font-mono text-xs">{Number(effective.be1).toLocaleString('en-IN')}</td>
                    <td className="px-2 py-1.5 text-right font-mono text-xs">{Number(effective.be2).toLocaleString('en-IN')}</td>
                    <td className="px-2 py-1.5 text-right font-mono text-xs">{Number(effective.be3).toLocaleString('en-IN')}</td>
                </>
            )}
            <td className="px-2 py-1.5 text-center">
                <BCOSubmissionBadge status={decision || 'pending'} />
            </td>
            <td className="px-2 py-1.5 text-center">
                <div className="flex items-center justify-center gap-1">
                    {isEditing ? (
                        <>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-emerald-700"
                                onClick={saveEdit}
                                title="Save edits"
                            >
                                <Save size={12} />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-slate-600"
                                onClick={() => setIsEditing(false)}
                                title="Cancel"
                            >
                                <X size={12} />
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-emerald-700 hover:bg-emerald-50"
                                onClick={() => onSetDecision(submission.id, 'accepted')}
                                title="Accept"
                            >
                                <Check size={12} />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-red-700 hover:bg-red-50"
                                onClick={() => onSetDecision(submission.id, 'rejected')}
                                title="Reject"
                            >
                                <X size={12} />
                            </Button>
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-slate-700 hover:bg-slate-100"
                                onClick={startEdit}
                                title="Edit values"
                            >
                                <Edit3 size={12} />
                            </Button>
                            {edits && Object.keys(edits).length > 0 && (
                                <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 px-2 text-amber-700 hover:bg-amber-50"
                                    onClick={() => onResetEdits(submission.id)}
                                    title="Reset edits"
                                >
                                    <RotateCcw size={12} />
                                </Button>
                            )}
                        </>
                    )}
                </div>
            </td>
        </tr>
    );
}
