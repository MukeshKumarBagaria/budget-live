import { useMemo, useState } from 'react';
import {
    ArrowRight,
    CheckCircle2,
    Clock,
    User2,
    Zap,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Checkbox } from '@/features/budget-expenditure/components/primitives/checkbox';
import { cn } from '@/lib/utils';

/**
 * DDO-list status is binary: did the DDO file their estimates or not?
 * (Per-line review status — accepted / rejected / system_generated — is
 *  the BCO's decision on the Step 2 review screen, not shown here.)
 */
const STATUS_META = {
    submitted: {
        label: 'Submitted',
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: CheckCircle2,
    },
    pending: {
        label: 'Pending Submission',
        cls: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: Clock,
    },
};

function StatusBadge({ status }) {
    const meta = STATUS_META[status] || STATUS_META.pending;
    const Icon = meta.icon;
    return (
        <span className={cn('inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full border', meta.cls)}>
            <Icon size={12} />
            {meta.label}
        </span>
    );
}

function StatTile({ label, value, accent, icon }) {
    return (
        <div className={cn('flex items-center gap-2.5 px-4 py-2.5 rounded-lg border', accent)}>
            {icon}
            <div>
                <p className="text-[10px] font-semibold uppercase tracking-wide opacity-70">{label}</p>
                <p className="text-lg font-bold leading-none mt-0.5">{value}</p>
            </div>
        </div>
    );
}

/**
 * Step 1 — DDO List with status, system-generated indicator, and bulk-generate action.
 */
export function BCODDOListStep({ allDDOs = [], onSelectDDO, onBulkGenerateSystem }) {
    const [selected, setSelected] = useState(new Set());

    // DDOs available for system generation = those that are still pending
    const pendingDDOs = useMemo(
        () => allDDOs.filter((d) => d.submissionStatus === 'pending'),
        [allDDOs]
    );

    const stats = useMemo(() => {
        const total = allDDOs.length;
        const submitted = allDDOs.filter((d) => d.submissionStatus === 'submitted').length;
        const pending = pendingDDOs.length;
        return { total, submitted, pending };
    }, [allDDOs, pendingDDOs.length]);

    const toggleOne = (code) => {
        setSelected((prev) => {
            const next = new Set(prev);
            next.has(code) ? next.delete(code) : next.add(code);
            return next;
        });
    };

    const allPendingSelected =
        pendingDDOs.length > 0 && pendingDDOs.every((d) => selected.has(d.code));

    const toggleAllPending = () => {
        if (allPendingSelected) {
            setSelected(new Set());
        } else {
            setSelected(new Set(pendingDDOs.map((d) => d.code)));
        }
    };

    const handleBulkGenerate = () => {
        if (selected.size === 0) return;
        const codes = Array.from(selected);
        onBulkGenerateSystem?.(codes);
        setSelected(new Set());
    };

    return (
        <div className="space-y-4">
            {/* Top info + stats */}
            <div className="bg-blue-50 border border-blue-100 rounded-xl px-5 py-3.5 flex items-start gap-3">
                <div className="p-1.5 bg-blue-100 rounded-lg mt-0.5 flex-shrink-0">
                    <User2 size={16} className="text-blue-700" />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-900">
                        {stats.total} DDO{stats.total !== 1 ? 's' : ''} assigned to you
                    </p>
                    <p className="text-xs text-blue-700 mt-0.5">
                        Click <strong>Review</strong> to choose a scheme and view that DDO's budget estimates,
                        or select pending DDOs and click <strong>Generate System Data</strong> to auto-fill their estimates.
                    </p>
                </div>
            </div>

            {/* Stat tiles */}
            <div className="grid grid-cols-3 gap-3">
                <StatTile
                    label="Total DDOs"
                    value={stats.total}
                    accent="bg-white border-slate-200 text-slate-700"
                    icon={<User2 size={18} className="text-slate-500" />}
                />
                <StatTile
                    label="Submitted"
                    value={`${stats.submitted} / ${stats.total}`}
                    accent="bg-emerald-50 border-emerald-200 text-emerald-800"
                    icon={<CheckCircle2 size={18} className="text-emerald-600" />}
                />
                <StatTile
                    label="Pending Submission"
                    value={stats.pending}
                    accent="bg-amber-50 border-amber-200 text-amber-800"
                    icon={<Clock size={18} className="text-amber-600" />}
                />
            </div>

            {/* DDO Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                {/* Card header */}
                <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50 flex items-center justify-between gap-3">
                    <div>
                        <h2 className="text-sm font-semibold text-slate-800">Your Assigned DDOs</h2>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Click Review to see that DDO's estimates, or bulk-generate for pending DDOs below.
                        </p>
                    </div>
                    {/* Bulk action */}
                    {pendingDDOs.length > 0 && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                            {selected.size > 0 && (
                                <span className="text-xs font-semibold text-violet-700 bg-violet-50 border border-violet-200 px-2.5 py-1 rounded-full">
                                    {selected.size} selected
                                </span>
                            )}
                            <Button
                                size="sm"
                                className={cn(
                                    'gap-1.5',
                                    selected.size > 0
                                        ? 'bg-violet-600 hover:bg-violet-700 text-white'
                                        : 'bg-slate-100 text-slate-400 cursor-not-allowed border border-slate-200'
                                )}
                                disabled={selected.size === 0}
                                onClick={handleBulkGenerate}
                            >
                                <Zap size={14} />
                                Generate System Data
                            </Button>
                        </div>
                    )}
                </div>

                {/* Table */}
                {allDDOs.length === 0 ? (
                    <div className="py-16 text-center text-slate-500 text-sm">
                        No DDOs assigned to you.
                    </div>
                ) : (
                    <table className="w-full">
                        <thead>
                            <tr className="text-left text-[11px] uppercase tracking-wide text-slate-500 bg-slate-50 border-b border-slate-200">
                                <th className="px-4 py-2.5 w-10">
                                    {pendingDDOs.length > 0 && (
                                        <Checkbox
                                            checked={allPendingSelected}
                                            onCheckedChange={toggleAllPending}
                                            aria-label="Select all pending DDOs"
                                        />
                                    )}
                                </th>
                                <th className="px-4 py-2.5 w-10 font-semibold">#</th>
                                <th className="px-4 py-2.5 font-semibold">DDO Name</th>
                                <th className="px-4 py-2.5 font-semibold">DDO Code</th>
                                <th className="px-4 py-2.5 font-semibold w-40">Status</th>
                                <th className="px-4 py-2.5 w-40"></th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {allDDOs.map((ddo, i) => {
                                const isPending = ddo.submissionStatus === 'pending';
                                const isSelected = selected.has(ddo.code);
                                return (
                                    <tr
                                        key={ddo.code}
                                        className={cn(
                                            'group transition-colors',
                                            isSelected ? 'bg-violet-50/50' : 'hover:bg-blue-50/40'
                                        )}
                                    >
                                        <td className="px-4 py-4 text-center">
                                            {isPending ? (
                                                <Checkbox
                                                    checked={isSelected}
                                                    onCheckedChange={() => toggleOne(ddo.code)}
                                                    aria-label={`Select ${ddo.name}`}
                                                />
                                            ) : (
                                                <span className="text-slate-300">—</span>
                                            )}
                                        </td>
                                        <td className="px-4 py-4 text-slate-400 text-xs">{i + 1}</td>
                                        <td className="px-4 py-4">
                                            <button
                                                className="font-semibold text-slate-900 text-sm text-left hover:text-blue-700 transition-colors"
                                                onClick={() => onSelectDDO(ddo.code)}
                                            >
                                                {ddo.name}
                                            </button>
                                        </td>
                                        <td className="px-4 py-4">
                                            <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                                {ddo.code}
                                            </span>
                                        </td>
                                        <td className="px-4 py-4">
                                            <StatusBadge status={ddo.submissionStatus} />
                                        </td>
                                        <td className="px-4 py-4 text-right">
                                            <Button
                                                size="sm"
                                                className="gap-1.5"
                                                onClick={() => onSelectDDO(ddo.code)}
                                            >
                                                Review <ArrowRight size={13} />
                                            </Button>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}

                {/* Footer hint */}
                {pendingDDOs.length === 0 && allDDOs.length > 0 && (
                    <div className="px-5 py-3 bg-emerald-50 border-t border-emerald-100 text-xs text-emerald-700 flex items-center gap-2">
                        <CheckCircle2 size={14} className="text-emerald-600" />
                        All assigned DDOs have submitted their estimates.
                    </div>
                )}
            </div>
        </div>
    );
}
