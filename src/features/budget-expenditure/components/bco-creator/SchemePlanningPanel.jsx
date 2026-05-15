import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Label } from '@/features/budget-expenditure/components/primitives/label';
import { SDG_GOALS } from '@/features/budget-expenditure/data/referenceData';
import { cn } from '@/lib/utils';

/**
 * Planning fields at scheme level (entered once per scheme, not per DDO or per line).
 *
 * Conditionally rendered fields:
 *  - Social Tags %  (RM_BCO_13, Σ ≤ 100)
 *  - SDG Goals      (multi-select)
 *  - Geography %    (RM_BCO_12, Σ ≤ 100 — simple textbox for now)
 *  - Sector         (free text)
 *  - MDPI / Youth flags
 */
export function SchemePlanningPanel({ planning, planningConfig, onPatch }) {
    if (!planningConfig) return null;
    const {
        requiresOutcome,
        requiresSDG,
        requiresGeography,
        requiresSector,
    } = planningConfig;
    const anyVisible =
        requiresOutcome || requiresSDG || requiresGeography || requiresSector;
    if (!anyVisible) return null;

    const social = planning?.social || { sc: 0, st: 0, women: 0, child: 0, youth: 0 };
    const socialTotal = Object.values(social).reduce((a, b) => a + Number(b || 0), 0);

    const sdgs = planning?.sdgs || [];

    const toggleSDG = (id) => {
        const next = sdgs.includes(id) ? sdgs.filter((x) => x !== id) : [...sdgs, id];
        onPatch({ sdgs: next });
    };

    return (
        <div className="bg-white border border-slate-200 rounded-xl shadow-sm">
            <div className="px-4 py-2.5 border-b border-slate-200 bg-slate-50">
                <h3 className="text-sm font-semibold text-slate-900">Scheme Planning</h3>
                <p className="text-[11px] text-slate-500">
                    Entered once per scheme at consolidated level — not per DDO or per budget line.
                </p>
            </div>
            <div className="p-4 space-y-4">
                {requiresOutcome && (
                    <div>
                        <Label className="text-xs font-semibold text-slate-700">
                            Outcome — Social Tagging (%)
                        </Label>
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-2 mt-1">
                            {['sc', 'st', 'women', 'child', 'youth'].map((k) => (
                                <div key={k}>
                                    <Label className="text-[10px] text-slate-500 uppercase">{k}</Label>
                                    <Input
                                        type="number"
                                        value={social[k] || 0}
                                        onChange={(e) =>
                                            onPatch({
                                                social: {
                                                    ...social,
                                                    [k]: Number(e.target.value || 0),
                                                },
                                            })
                                        }
                                        className="h-8 text-right text-xs"
                                    />
                                </div>
                            ))}
                        </div>
                        <div
                            className={cn(
                                'mt-1 text-[11px]',
                                socialTotal > 100
                                    ? 'text-red-700 font-medium'
                                    : 'text-slate-500'
                            )}
                        >
                            Total: {socialTotal}%{' '}
                            {socialTotal > 100 && '• Σ must be ≤ 100% (RM_BCO_13)'}
                        </div>
                    </div>
                )}

                {requiresSDG && (
                    <div>
                        <Label className="text-xs font-semibold text-slate-700">
                            SDG Goals
                        </Label>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-1.5 mt-1 max-h-40 overflow-auto pr-1">
                            {SDG_GOALS.map((g) => (
                                <button
                                    key={g.id}
                                    onClick={() => toggleSDG(g.id)}
                                    className={cn(
                                        'text-left text-[11px] rounded-md border px-2 py-1.5 transition',
                                        sdgs.includes(g.id)
                                            ? 'border-blue-500 bg-blue-50 text-blue-700 font-medium'
                                            : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                                    )}
                                >
                                    <span
                                        className="inline-block w-2 h-2 rounded-full mr-2 align-middle"
                                        style={{ backgroundColor: g.color }}
                                    />
                                    {g.id}. {g.name}
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {requiresGeography && (
                    <div>
                        <Label className="text-xs font-semibold text-slate-700">
                            Geography Tag(s) — comma separated
                        </Label>
                        <Input
                            value={planning?.geography || ''}
                            onChange={(e) => onPatch({ geography: e.target.value })}
                            placeholder="e.g. Statewide, District - Bhopal, Block - Urban"
                            className="h-8 text-xs mt-1"
                        />
                    </div>
                )}

                {requiresSector && (
                    <div>
                        <Label className="text-xs font-semibold text-slate-700">Sector</Label>
                        <Input
                            value={planning?.sector || ''}
                            onChange={(e) => onPatch({ sector: e.target.value })}
                            placeholder="e.g. Education, Health, Infrastructure"
                            className="h-8 text-xs mt-1"
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
