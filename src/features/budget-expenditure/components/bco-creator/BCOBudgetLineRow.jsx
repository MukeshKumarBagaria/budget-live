import { Fragment, useState } from 'react';
import {
    Check,
    ChevronDown,
    ChevronRight,
    RotateCcw,
    Sparkles,
    Trash2,
    Zap,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { cn } from '@/lib/utils';
import { BCODDOSubmissionRow } from './BCODDOSubmissionRow';

const NATURE_BADGE = {
    capital: 'bg-purple-100 text-purple-700 border-purple-200',
    revenue: 'bg-blue-100 text-blue-700 border-blue-200',
    loan: 'bg-amber-100 text-amber-700 border-amber-200',
    public: 'bg-slate-100 text-slate-700 border-slate-200',
    unknown: 'bg-slate-100 text-slate-600 border-slate-200',
};

function natureLabel(majorHead) {
    const c = String(majorHead || '').charAt(0);
    if (c === '4' || c === '5') return { kind: 'capital', label: 'Capital' };
    if (c === '2' || c === '3') return { kind: 'revenue', label: 'Revenue' };
    if (c === '6' || c === '7') return { kind: 'loan', label: 'Loan' };
    if (c === '8') return { kind: 'public', label: 'Public Account' };
    return { kind: 'unknown', label: 'Other' };
}

/**
 * One Budget Line in a Scheme.
 * Top row shows aggregated DDO status + editable BCO consolidated figures.
 * Expanded row shows individual DDO submissions, non-submitted DDOs (with Generate),
 * and BCO-level actions (system generate, reset, remove if new).
 */
export function BCOBudgetLineRow({
    row,
    submissions,
    assignedDDOs,
    decisionsBySubmissionId,
    editsBySubmissionId,
    onSetDecision,
    onAcceptAllForLine,
    onEditSubmission,
    onResetSubmissionEdits,
    onDiscardSubmission,
    onGenerateForDDO,
    onSetConsolidatedLine,
    onResetConsolidatedLine,
    onGenerateAtBCOLevel,
    onRemoveNewBudgetLine,
}) {
    const [expanded, setExpanded] = useState(false);

    const nature = row.majorHead ? natureLabel(row.majorHead) : { kind: 'unknown', label: 'Other' };
    const breachAggregate =
        row.consolidationSource === 'manual' &&
        (Math.abs(row.consolidatedBE1 - row.consolidatedBE2) > 0 ||
            Math.abs(row.consolidatedBE2 - row.consolidatedBE3) > 0);

    const submittedDDOCodes = new Set((submissions || []).map((s) => s.ddoCode));
    const nonSubmittedDDOs = (assignedDDOs || []).filter((d) => !submittedDDOCodes.has(d.code));

    return (
        <Fragment>
            <tr className="border-b border-slate-100 hover:bg-slate-50">
                <td className="px-2 py-2">
                    <button onClick={() => setExpanded((p) => !p)} className="p-1 text-slate-500">
                        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
                    </button>
                </td>
                <td className="px-2 py-2 min-w-[260px]">
                    <div className="flex items-center gap-2 mb-0.5">
                        <code className="font-mono text-[11px] text-slate-900 font-semibold">
                            {row.budgetHead}
                        </code>
                        <span
                            className={cn(
                                'text-[10px] px-1.5 py-0.5 rounded border',
                                NATURE_BADGE[nature.kind]
                            )}
                        >
                            {nature.label}
                        </span>
                        {row.isNewLine && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200">
                                New • Token ₹{row.tokenAmount}K
                            </span>
                        )}
                    </div>
                    <div className="text-[11px] text-slate-600 truncate max-w-[320px]">
                        {row.schemeName}
                    </div>
                </td>
                <td className="px-2 py-2 text-center">
                    <span
                        className={cn(
                            'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium',
                            row.acceptedCount === row.ddoSubmissionCount && row.ddoSubmissionCount > 0
                                ? 'bg-emerald-100 text-emerald-700'
                                : 'bg-amber-100 text-amber-700'
                        )}
                    >
                        {row.acceptedCount}/{row.ddoSubmissionCount}
                    </span>
                </td>
                {['consolidatedRE', 'consolidatedBE1', 'consolidatedBE2', 'consolidatedBE3'].map((k) => (
                    <td key={k} className="px-1 py-1.5">
                        <Input
                            type="number"
                            value={row[k] || ''}
                            onChange={(e) =>
                                onSetConsolidatedLine(row.lineId, {
                                    [k.replace('consolidated', '').toLowerCase()]: Number(
                                        e.target.value || 0
                                    ),
                                })
                            }
                            className={cn(
                                'h-7 text-right text-xs',
                                row.consolidationSource === 'manual' && 'bg-blue-50',
                                row.consolidationSource === 'system' && 'bg-violet-50'
                            )}
                        />
                    </td>
                ))}
                <td className="px-2 py-1.5">
                    <Input
                        value={row.remarks}
                        onChange={(e) =>
                            onSetConsolidatedLine(row.lineId, { remarks: e.target.value })
                        }
                        placeholder="BCO remarks"
                        className="h-7 text-xs"
                    />
                </td>
                <td className="px-2 py-2 text-center">
                    <div className="flex items-center justify-center gap-1 flex-wrap">
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-emerald-700"
                            onClick={() => onAcceptAllForLine(row.lineId)}
                            title="Accept all DDO submissions for this line"
                        >
                            <Check size={12} />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-violet-700"
                            onClick={() => onGenerateAtBCOLevel(row.lineId)}
                            title="Generate BCO-level system estimate"
                        >
                            <Sparkles size={12} />
                        </Button>
                        <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 px-2 text-amber-700"
                            onClick={() => onResetConsolidatedLine(row.lineId)}
                            title="Reset BCO override to accepted aggregate"
                        >
                            <RotateCcw size={12} />
                        </Button>
                        {row.isNewLine && (
                            <Button
                                size="sm"
                                variant="ghost"
                                className="h-6 px-2 text-red-700"
                                onClick={() => onRemoveNewBudgetLine(row.lineId)}
                                title="Remove this new budget line"
                            >
                                <Trash2 size={12} />
                            </Button>
                        )}
                    </div>
                </td>
            </tr>
            {expanded && (
                <tr>
                    <td colSpan={9} className="bg-slate-50 px-4 py-3 border-b border-slate-200">
                        <div className="rounded-lg border border-slate-200 bg-white overflow-hidden">
                            <table className="w-full text-xs">
                                <thead className="bg-slate-100 text-slate-700">
                                    <tr>
                                        <th className="px-2 py-1.5 text-left">DDO</th>
                                        <th className="px-2 py-1.5 text-right w-[80px]">RE</th>
                                        <th className="px-2 py-1.5 text-right w-[80px]">BE1</th>
                                        <th className="px-2 py-1.5 text-right w-[80px]">BE2</th>
                                        <th className="px-2 py-1.5 text-right w-[80px]">BE3</th>
                                        <th className="px-2 py-1.5 text-center w-[110px]">Decision</th>
                                        <th className="px-2 py-1.5 text-center w-[150px]">Actions</th>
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
                                            <td colSpan={7} className="px-2 py-1.5 text-[11px] text-slate-500 uppercase tracking-wide font-semibold">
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
                                            <td colSpan={4} className="px-2 py-1.5 text-center text-[11px] text-slate-500 italic">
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
                                                            lineId: row.lineId,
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
                                            <td colSpan={7} className="px-2 py-3 text-center text-slate-500 italic">
                                                No DDO submissions and no assigned DDOs.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                            {breachAggregate && (
                                <div className="px-3 py-1.5 bg-amber-50 border-t border-amber-200 text-[11px] text-amber-800">
                                    BCO override active — values are no longer derived from accepted DDO totals.
                                </div>
                            )}
                        </div>
                    </td>
                </tr>
            )}
        </Fragment>
    );
}
