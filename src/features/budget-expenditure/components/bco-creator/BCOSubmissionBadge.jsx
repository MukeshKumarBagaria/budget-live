import { cn } from '@/lib/utils';

const VARIANTS = {
    pending: { label: 'Pending', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
    accepted: { label: 'Accepted', cls: 'bg-emerald-100 text-emerald-700 border-emerald-200' },
    rejected: { label: 'Rejected', cls: 'bg-red-100 text-red-700 border-red-200' },
    submitted: { label: 'Submitted', cls: 'bg-blue-100 text-blue-700 border-blue-200' },
    not_submitted: { label: 'Not Submitted', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    system_generated: { label: 'System Generated', cls: 'bg-violet-100 text-violet-700 border-violet-200' },
    draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-600 border-slate-200' },
    in_progress: { label: 'In Progress', cls: 'bg-amber-100 text-amber-700 border-amber-200' },
};

/** Compact status pill used across BCO Creator. */
export function BCOSubmissionBadge({ status, className }) {
    const v = VARIANTS[status] || VARIANTS.pending;
    return (
        <span className={cn('px-2 py-0.5 text-[11px] font-medium rounded-full border', v.cls, className)}>
            {v.label}
        </span>
    );
}
