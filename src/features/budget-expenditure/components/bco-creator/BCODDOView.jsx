import { useState } from 'react';
import { Check, ChevronDown, ChevronRight, User2 } from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { cn } from '@/lib/utils';
import { BCOSubmissionBadge } from './BCOSubmissionBadge';
import { BCODDOSubmissionRow } from './BCODDOSubmissionRow';

/**
 * DDO-wise grouped view (Wireframe A).
 *
 * Each DDO is a card that lists all its submissions across budget lines in the scheme.
 * The Accept-All affordance lives at the DDO level for bulk action.
 */
export function BCODDOView({
    ddos,
    decisionsBySubmissionId,
    editsBySubmissionId,
    onSetDecision,
    onAcceptAllForDDO,
    onEditSubmission,
    onResetSubmissionEdits,
    onDiscardSubmission,
    budgetLinesById,
}) {
    return (
        <div className="space-y-3">
            {ddos.length === 0 && (
                <div className="bg-white border border-slate-200 rounded-xl p-6 text-center text-slate-500">
                    No DDOs assigned for this scheme.
                </div>
            )}
            {ddos.map((d) => (
                <DDOGroup
                    key={d.code}
                    ddo={d}
                    decisionsBySubmissionId={decisionsBySubmissionId}
                    editsBySubmissionId={editsBySubmissionId}
                    onSetDecision={onSetDecision}
                    onAcceptAllForDDO={onAcceptAllForDDO}
                    onEditSubmission={onEditSubmission}
                    onResetSubmissionEdits={onResetSubmissionEdits}
                    onDiscardSubmission={onDiscardSubmission}
                    budgetLinesById={budgetLinesById}
                />
            ))}
        </div>
    );
}

function DDOGroup({
    ddo,
    decisionsBySubmissionId,
    editsBySubmissionId,
    onSetDecision,
    onAcceptAllForDDO,
    onEditSubmission,
    onResetSubmissionEdits,
    onDiscardSubmission,
    budgetLinesById,
}) {
    const [open, setOpen] = useState(false);
    const subs = ddo.submissions || [];
    const accepted = subs.filter((s) => decisionsBySubmissionId[s.id] === 'accepted').length;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden">
            <button
                onClick={() => setOpen((p) => !p)}
                className="w-full px-4 py-3 flex items-center gap-3 hover:bg-slate-50 text-left"
            >
                {open ? (
                    <ChevronDown size={16} className="text-slate-500" />
                ) : (
                    <ChevronRight size={16} className="text-slate-500" />
                )}
                <div className="p-1.5 bg-blue-100 rounded-md">
                    <User2 size={16} className="text-blue-700" />
                </div>
                <div className="flex-1 min-w-0">
                    <div className="font-semibold text-slate-900 text-sm">{ddo.name}</div>
                    <div className="text-[11px] text-slate-500">{ddo.code}</div>
                </div>
                <div className="flex items-center gap-4 text-xs">
                    <div className="text-center">
                        <div className="text-[10px] text-slate-500 uppercase">Submissions</div>
                        <div className="font-semibold text-slate-900">{subs.length}</div>
                    </div>
                    <div className="text-center">
                        <div className="text-[10px] text-slate-500 uppercase">Accepted</div>
                        <div className="font-semibold text-emerald-700">
                            {accepted}/{subs.length}
                        </div>
                    </div>
                    <BCOSubmissionBadge status={ddo.actualStatus} />
                    <Button
                        size="sm"
                        variant="outline"
                        className={cn(
                            'gap-1 border-emerald-500 text-emerald-700 hover:bg-emerald-50',
                            subs.length === 0 && 'opacity-50 cursor-not-allowed'
                        )}
                        onClick={(e) => {
                            e.stopPropagation();
                            if (subs.length > 0) onAcceptAllForDDO(ddo.code);
                        }}
                    >
                        <Check size={12} /> Accept All
                    </Button>
                </div>
            </button>
            {open && (
                <div className="border-t border-slate-200">
                    {subs.length === 0 ? (
                        <div className="px-4 py-4 text-center text-[12px] text-slate-500 italic">
                            This DDO has not submitted any estimates yet.
                        </div>
                    ) : (
                        <table className="w-full text-xs">
                            <thead className="bg-slate-100">
                                <tr className="text-slate-700">
                                    <th className="px-2 py-1.5 text-left">Budget Line (DDO)</th>
                                    <th className="px-2 py-1.5 text-right w-[80px]">RE</th>
                                    <th className="px-2 py-1.5 text-right w-[80px]">BE1</th>
                                    <th className="px-2 py-1.5 text-right w-[80px]">BE2</th>
                                    <th className="px-2 py-1.5 text-right w-[80px]">BE3</th>
                                    <th className="px-2 py-1.5 text-center w-[110px]">Decision</th>
                                    <th className="px-2 py-1.5 text-center w-[150px]">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {subs.map((s) => {
                                    const bl = budgetLinesById[s.budgetLineItemId];
                                    return (
                                        <BCODDOSubmissionRow
                                            key={s.id}
                                            submission={{
                                                ...s,
                                                ddoName: bl?.budgetHead || s.ddoName,
                                                ddoCode: bl?.schemeNomenclature || s.ddoCode,
                                            }}
                                            decision={decisionsBySubmissionId[s.id] || 'pending'}
                                            edits={editsBySubmissionId[s.id]}
                                            onSetDecision={onSetDecision}
                                            onEdit={onEditSubmission}
                                            onResetEdits={onResetSubmissionEdits}
                                            onDiscard={onDiscardSubmission}
                                        />
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}
