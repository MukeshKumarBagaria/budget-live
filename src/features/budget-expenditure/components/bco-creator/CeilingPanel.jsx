import { AlertTriangle, Paperclip, ShieldCheck } from 'lucide-react';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Textarea } from '@/features/budget-expenditure/components/primitives/textarea';
import { Label } from '@/features/budget-expenditure/components/primitives/label';
import { cn } from '@/lib/utils';

function Bar({ label, value, ceiling, exceeds }) {
    const used = Math.min(Number(value || 0), Number(ceiling || 0));
    const pct = ceiling > 0 ? Math.min((value / ceiling) * 100, 100) : 0;
    const overPct = ceiling > 0 ? Math.max(((value - ceiling) / ceiling) * 100, 0) : 0;
    return (
        <div>
            <div className="flex items-center justify-between text-[11px] mb-0.5">
                <span className="text-slate-600">
                    {label}{' '}
                    {exceeds && (
                        <span className="text-red-700 font-medium">• Exceeds Ceiling</span>
                    )}
                </span>
                <span className={cn('font-mono', exceeds ? 'text-red-700' : 'text-slate-700')}>
                    {Number(value || 0).toLocaleString('en-IN')} / {Number(ceiling || 0).toLocaleString('en-IN')}
                </span>
            </div>
            <div className="h-2 rounded-full bg-slate-100 overflow-hidden flex">
                <div
                    className={cn('h-full', exceeds ? 'bg-red-500' : 'bg-emerald-500')}
                    style={{ width: `${pct}%` }}
                />
                {exceeds && (
                    <div
                        className="h-full bg-red-300"
                        style={{ width: `${Math.min(overPct, 100)}%` }}
                    />
                )}
            </div>
        </div>
    );
}

/**
 * Ceiling and Capping validation panel.
 *
 * Implements RM_BCO_14, RM_BCO_15, RM_BCO_22, RM_BCO_23:
 *  - Compares consolidated BE1 against Total / Capital / Revenue ceilings.
 *  - Renders breach indicator + justification + attachment fields when exceeded.
 *  - Same UX applies to the Committee Year-wise Cap.
 */
export function CeilingPanel({
    totals,
    breach,
    committeeCapBreach,
    onPatchBreach,
    onPatchCapBreach,
}) {
    const exceedsCeiling = totals.exceedsTotal || totals.exceedsCapital || totals.exceedsRevenue;
    const exceedsCap = totals.exceedsYearlyCap;
    const onAttach = (e, target) => {
        const f = e.target.files?.[0];
        if (!f) return;
        if (target === 'ceiling') onPatchBreach({ attachmentName: f.name });
        else onPatchCapBreach({ attachmentName: f.name });
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50 flex items-center gap-2">
                <ShieldCheck size={16} className="text-slate-600" />
                <div className="flex-1">
                    <h3 className="text-sm font-semibold text-slate-900">
                        Ceiling & Committee Cap
                    </h3>
                    <p className="text-[11px] text-slate-500">
                        Validated at overall BCO level — not per budget line. All figures in
                        Thousands.
                    </p>
                </div>
            </div>
            <div className="p-4 space-y-3">
                <Bar
                    label="Total BE1 vs Total Ceiling"
                    value={totals.total}
                    ceiling={totals.ceilings.total}
                    exceeds={totals.exceedsTotal}
                />
                <Bar
                    label="Capital BE1 vs Capital Ceiling"
                    value={totals.capital}
                    ceiling={totals.ceilings.capital}
                    exceeds={totals.exceedsCapital}
                />
                <Bar
                    label="Revenue BE1 vs Revenue Ceiling"
                    value={totals.revenue}
                    ceiling={totals.ceilings.revenue}
                    exceeds={totals.exceedsRevenue}
                />
                <Bar
                    label="Total BE1 vs Committee Yearly Cap"
                    value={totals.total}
                    ceiling={totals.yearlyCap}
                    exceeds={totals.exceedsYearlyCap}
                />

                {exceedsCeiling && (
                    <div className="rounded-lg border border-red-200 bg-red-50 p-3 space-y-2">
                        <div className="flex items-center gap-2 text-sm text-red-800 font-semibold">
                            <AlertTriangle size={14} /> Ceiling Exceeded
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <Label className="text-[11px]">Extra Amount (Thousands)</Label>
                                <Input
                                    type="number"
                                    value={breach?.extraAmount || 0}
                                    onChange={(e) =>
                                        onPatchBreach({
                                            extraAmount: Number(e.target.value || 0),
                                        })
                                    }
                                    className="h-8 text-right text-xs mt-1"
                                />
                            </div>
                            <div>
                                <Label className="text-[11px]">Supporting Document</Label>
                                <label className="flex items-center gap-1 mt-1 h-8 px-2 border border-dashed border-red-300 rounded cursor-pointer hover:bg-red-100 text-[11px]">
                                    <Paperclip size={12} />
                                    {breach?.attachmentName || 'Attach file'}
                                    <input
                                        type="file"
                                        className="hidden"
                                        onChange={(e) => onAttach(e, 'ceiling')}
                                    />
                                </label>
                            </div>
                        </div>
                        <div>
                            <Label className="text-[11px]">Justification (mandatory)</Label>
                            <Textarea
                                value={breach?.justification || ''}
                                onChange={(e) =>
                                    onPatchBreach({ justification: e.target.value })
                                }
                                placeholder="Explain why the ceiling is exceeded"
                                rows={2}
                                className="text-xs mt-1"
                            />
                        </div>
                    </div>
                )}

                {exceedsCap && (
                    <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-2">
                        <div className="flex items-center gap-2 text-sm text-amber-800 font-semibold">
                            <AlertTriangle size={14} /> Exceeds Committee Approved Limit
                        </div>
                        <div>
                            <Label className="text-[11px]">Supporting Document</Label>
                            <label className="flex items-center gap-1 mt-1 h-8 px-2 border border-dashed border-amber-300 rounded cursor-pointer hover:bg-amber-100 text-[11px]">
                                <Paperclip size={12} />
                                {committeeCapBreach?.attachmentName || 'Attach file'}
                                <input
                                    type="file"
                                    className="hidden"
                                    onChange={(e) => onAttach(e, 'cap')}
                                />
                            </label>
                        </div>
                        <div>
                            <Label className="text-[11px]">Justification (mandatory)</Label>
                            <Textarea
                                value={committeeCapBreach?.justification || ''}
                                onChange={(e) =>
                                    onPatchCapBreach({ justification: e.target.value })
                                }
                                placeholder="Explain why the Committee cap is exceeded; will be routed to Admin Dept & FD"
                                rows={2}
                                className="text-xs mt-1"
                            />
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
