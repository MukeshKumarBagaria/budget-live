import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Label } from '@/features/budget-expenditure/components/primitives/label';
import { cn } from '@/lib/utils';

/**
 * State / Centre share for Centrally Sponsored Schemes.
 *
 * Codes follow the user story:
 *  - 75-001 → State share
 *  - 75-005 → Centre share
 *  - Others → e.g. EAP Grants/Loans
 *
 * Validates Σ = 100% (RM_BCO_26).
 */
export function ShareAllocationPanel({ share, planningConfig, onPatch }) {
    if (!planningConfig?.isCentrallySponsored) return null;

    const stateShare = Number(share?.state || 0);
    const centreShare = Number(share?.centre || 0);
    const otherShare = Number(share?.others || 0);
    const total = stateShare + centreShare + otherShare;
    const valid = Math.abs(total - 100) < 0.01;

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50">
                <h3 className="text-sm font-semibold text-slate-900">State / Centre Share</h3>
                <p className="text-[11px] text-slate-500">
                    Centrally Sponsored Scheme (segment {planningConfig.segmentCode || '0700/1500'}).
                    State + Centre + Others must total 100%.
                </p>
            </div>
            <div className="p-4 space-y-2">
                <div className="grid grid-cols-3 gap-3">
                    <div>
                        <Label className="text-[11px] text-slate-600">State (75-001) %</Label>
                        <Input
                            type="number"
                            value={stateShare}
                            onChange={(e) => onPatch({ state: Number(e.target.value || 0) })}
                            className="h-8 text-right text-xs mt-1"
                        />
                    </div>
                    <div>
                        <Label className="text-[11px] text-slate-600">Centre (75-005) %</Label>
                        <Input
                            type="number"
                            value={centreShare}
                            onChange={(e) => onPatch({ centre: Number(e.target.value || 0) })}
                            className="h-8 text-right text-xs mt-1"
                        />
                    </div>
                    <div>
                        <Label className="text-[11px] text-slate-600">Others (EAP etc.) %</Label>
                        <Input
                            type="number"
                            value={otherShare}
                            onChange={(e) => onPatch({ others: Number(e.target.value || 0) })}
                            className="h-8 text-right text-xs mt-1"
                        />
                    </div>
                </div>
                <div
                    className={cn(
                        'text-[11px] font-medium',
                        valid ? 'text-emerald-700' : 'text-red-700'
                    )}
                >
                    Total: {total}% {valid ? '✓' : '• Must equal exactly 100% (RM_BCO_26)'}
                </div>
            </div>
        </div>
    );
}
