/**
 * BCOCompiledView — Step 3: Final Compilation.
 *
 * Flow:
 *   1. BCO picks a scheme from the scheme selector at the top.
 *   2. All budget lines under that scheme are shown in the same table layout
 *      used on the Step 2 review screen — sticky left columns, historical
 *      columns, then aggregated estimation columns (Σ RE, Σ BE1, Σ BE2, Σ BE3)
 *      summed across every DDO submission the BCO has accepted.
 *   3. A sticky "Send to Verifier" button forwards the entire compilation.
 */

import { useMemo, useState } from 'react';
import {
    ArrowLeft,
    CheckCircle2,
    FileSpreadsheet,
    Search,
    Send,
    Users,
    X,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { SchemeSelector } from '@/features/budget-expenditure/components/grid/SchemeSelector';
import { cn } from '@/lib/utils';
import { MOCK_HISTORICAL_DATA } from '@/features/budget-expenditure/data/mockData';
import { getBcoCompiledData } from '@/features/budget-expenditure/data/bcoCreatorMocks';

// ─── Indian formatter ─────────────────────────────────────────────────────────

function fmt(n) {
    const num = Number(n || 0);
    if (isNaN(num) || num === 0) return '0';
    const isNeg = num < 0;
    const str = Math.round(Math.abs(num)).toString();
    if (str.length <= 3) return (isNeg ? '-' : '') + str;
    const last3 = str.slice(-3);
    const rest = str.slice(0, -3);
    const parts = [];
    for (let i = rest.length; i > 0; i -= 2) {
        parts.unshift(rest.slice(Math.max(0, i - 2), i));
    }
    return (isNeg ? '-' : '') + parts.join(',') + ',' + last3;
}

function pctText(num, den) {
    if (!den || den === 0 || !num) return '—';
    return (((num - den) / den) * 100).toFixed(1) + '%';
}

// ─── Compiled Table (mirrors Step-2 review-table layout) ─────────────────────

function CompiledTable({ rows }) {
    if (!rows.length) {
        return (
            <div className="bg-white rounded-xl border border-slate-200 py-16 text-center text-slate-400 text-sm">
                No compiled budget lines for this scheme.
                <p className="text-xs mt-1">Either no DDOs have submitted yet, or none have been accepted.</p>
            </div>
        );
    }

    // Totals
    const totals = rows.reduce(
        (acc, r) => ({
            re: acc.re + r.totalRE,
            be1: acc.be1 + r.totalBE1,
            be2: acc.be2 + r.totalBE2,
            be3: acc.be3 + r.totalBE3,
            ddos: acc.ddos + r.ddoCount,
        }),
        { re: 0, be1: 0, be2: 0, be3: 0, ddos: 0 }
    );

    return (
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto max-h-[calc(100vh-26rem)] overflow-y-auto">
                <table className="w-full text-xs border-collapse [&_th]:border-r [&_th]:border-slate-200 [&_td]:border-slate-200 border-x border-slate-200 bg-white">
                    <thead className="sticky top-0 z-20 shadow-sm border-b-2 border-slate-300">
                        <tr>
                            {/* Sticky columns */}
                            <th className="sticky left-0 z-30 bg-slate-100 px-3 py-3 text-center text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-300 align-top w-12 shadow-[inset_-1px_0_0_0_#cbd5e1]">
                                Sr.<br/>No
                            </th>
                            <th className="sticky left-12 z-30 bg-slate-100 px-3 py-3 text-left text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-300 align-top w-64 shadow-[inset_-1px_0_0_0_#cbd5e1]">
                                Budget Head
                            </th>
                            <th className="sticky left-[19rem] z-30 bg-slate-100 px-3 py-3 text-left text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-slate-300 align-top w-44 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]">
                                Detail / Scheme
                            </th>
                            {/* Historical columns */}
                            <th className="bg-slate-50 px-2 py-3 text-right text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-300 align-top w-28 whitespace-pre-line leading-tight">BE (Prev FY){'\n'}(₹'000)</th>
                            <th className="bg-slate-50 px-2 py-3 text-right text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-300 align-top w-28 whitespace-pre-line leading-tight">Exp. (Prev FY){'\n'}(₹'000)</th>
                            <th className="bg-slate-50 px-2 py-3 text-right text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-300 align-top w-28 whitespace-pre-line leading-tight">BE (Curr FY){'\n'}(₹'000)</th>
                            <th className="bg-slate-50 px-2 py-3 text-right text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-300 align-top w-28 whitespace-pre-line leading-tight">Allotment{'\n'}(₹'000)</th>
                            <th className="bg-slate-50 px-2 py-3 text-right text-[11px] font-bold text-slate-700 uppercase tracking-wider border-b border-slate-300 align-top w-28 whitespace-pre-line leading-tight">Exp.{'\n'}Cutoff (₹'000)</th>
                            {/* Compiled estimation columns */}
                            <th className="bg-emerald-50 px-2 py-3 text-right text-[11px] font-bold text-emerald-800 uppercase tracking-wider border-b border-slate-300 align-top w-32 whitespace-pre-line leading-tight border-l-2 border-l-emerald-200">Σ RE{'\n'}(All DDOs)</th>
                            <th className="bg-emerald-50 px-2 py-3 text-right text-[11px] font-bold text-emerald-800 uppercase tracking-wider border-b border-slate-300 align-top w-28 whitespace-pre-line leading-tight">Total RE</th>
                            <th className="bg-emerald-50 px-2 py-3 text-right text-[11px] font-bold text-emerald-800 uppercase tracking-wider border-b border-slate-300 align-top w-24">% RE / BE</th>
                            <th className="bg-blue-50 px-2 py-3 text-right text-[11px] font-bold text-blue-800 uppercase tracking-wider border-b border-slate-300 align-top w-32 whitespace-pre-line leading-tight border-l-2 border-l-blue-200">Σ BE1{'\n'}(All DDOs)</th>
                            <th className="bg-blue-50 px-2 py-3 text-right text-[11px] font-bold text-blue-800 uppercase tracking-wider border-b border-slate-300 align-top w-24">% BE1 / BE</th>
                            <th className="bg-blue-50 px-2 py-3 text-right text-[11px] font-bold text-blue-800 uppercase tracking-wider border-b border-slate-300 align-top w-32 whitespace-pre-line leading-tight">Σ BE2{'\n'}(All DDOs)</th>
                            <th className="bg-blue-50 px-2 py-3 text-right text-[11px] font-bold text-blue-800 uppercase tracking-wider border-b border-slate-300 align-top w-32 whitespace-pre-line leading-tight">Σ BE3{'\n'}(All DDOs)</th>
                            {/* DDO count + status */}
                            <th className="bg-violet-50 px-2 py-3 text-center text-[11px] font-bold text-violet-800 uppercase tracking-wider border-b border-slate-300 align-top w-20 border-l-2 border-l-violet-200">DDOs</th>
                            <th className="bg-violet-50 px-2 py-3 text-center text-[11px] font-bold text-violet-800 uppercase tracking-wider border-b border-slate-300 align-top w-24">Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {rows.map((r, idx) => {
                            const history = MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === r.lineId);
                            const fy1 = (history?.fy1 || 0) / 1e3;
                            const atd = (history?.actualTillDate || 0) / 1e3;
                            const cbe = (history?.currentYearBE || 0) / 1e3;
                            const totalRE = atd + r.totalRE;
                            const pctRE = pctText(totalRE, fy1);
                            const pctBE1 = pctText(r.totalBE1, cbe);
                            const stickyBg = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
                            const rowBg = idx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50';

                            return (
                                <tr key={r.lineId} className={cn('border-b border-slate-100 hover:bg-blue-50/20 transition-colors', rowBg)}>
                                    <td className={cn('sticky left-0 z-10 px-2 py-2 text-center font-bold text-blue-600 text-xs shadow-[inset_-1px_0_0_0_#cbd5e1]', stickyBg)}>
                                        {idx + 1}
                                    </td>
                                    <td className={cn('sticky left-12 z-10 px-2 py-2 shadow-[inset_-1px_0_0_0_#cbd5e1]', stickyBg)}>
                                        <code className="text-xs font-mono font-semibold text-slate-900">{r.budgetHead}</code>
                                        {r.chargedOrVoted && (
                                            <span className={cn('ml-1.5 text-[10px] font-bold px-1 py-0.5 rounded',
                                                r.chargedOrVoted === 'Charged' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'
                                            )}>
                                                {r.chargedOrVoted === 'Charged' ? 'C' : 'V'}
                                            </span>
                                        )}
                                    </td>
                                    <td className={cn('sticky left-[19rem] z-10 px-2 py-2 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]', stickyBg)}>
                                        <p className="text-xs text-slate-700 font-medium truncate max-w-[160px]" title={r.schemeNomenclature || r.schemeName}>
                                            {r.schemeNomenclature || r.schemeName}
                                        </p>
                                    </td>
                                    {/* Historical */}
                                    <td className="px-2 py-2 text-right font-mono text-xs text-slate-600 border-r border-slate-200">{fmt(fy1)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-slate-600 border-r border-slate-200">{fmt(atd)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-slate-600 border-r border-slate-200">{fmt(cbe)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-slate-600 border-r border-slate-200">{fmt(cbe)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-slate-600 border-r border-slate-200">{fmt(atd)}</td>
                                    {/* Compiled — emerald */}
                                    <td className="px-2 py-2 text-right font-mono text-xs font-bold text-emerald-700 bg-emerald-50/40 border-r border-slate-200 border-l-2 border-l-emerald-200">{fmt(r.totalRE)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs font-semibold text-slate-900 bg-emerald-50/30 border-r border-slate-200">{fmt(totalRE)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-emerald-700 bg-emerald-50/30 border-r border-slate-200">{pctRE}</td>
                                    {/* Compiled — blue */}
                                    <td className="px-2 py-2 text-right font-mono text-xs font-bold text-blue-700 bg-blue-50/40 border-r border-slate-200 border-l-2 border-l-blue-200">{fmt(r.totalBE1)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-blue-700 bg-blue-50/30 border-r border-slate-200">{pctBE1}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-blue-700 bg-blue-50/40 border-r border-slate-200">{fmt(r.totalBE2)}</td>
                                    <td className="px-2 py-2 text-right font-mono text-xs text-blue-700 bg-blue-50/40 border-r border-slate-200">{fmt(r.totalBE3)}</td>
                                    {/* DDO count + Status */}
                                    <td className="px-2 py-2 text-center bg-violet-50/40 border-r border-slate-200 border-l-2 border-l-violet-200">
                                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 bg-white border border-violet-200 px-2 py-0.5 rounded-full" title={r.contributingDDOs?.map((d) => d.name).join(', ')}>
                                            <Users size={10} /> {r.ddoCount}
                                        </span>
                                    </td>
                                    <td className="px-2 py-2 text-center bg-violet-50/40 border-r border-slate-200">
                                        <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-full">
                                            <CheckCircle2 size={10} /> Ready
                                        </span>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                    {/* Totals footer */}
                    <tfoot className="bg-slate-100 sticky bottom-0 z-20 border-t-2 border-slate-300">
                        <tr className="text-xs font-bold">
                            <td className="sticky left-0 z-30 bg-slate-100 px-2 py-2.5 text-center shadow-[inset_-1px_0_0_0_#cbd5e1]">Σ</td>
                            <td className="sticky left-12 z-30 bg-slate-100 px-2 py-2.5 shadow-[inset_-1px_0_0_0_#cbd5e1] text-slate-600">{rows.length} lines</td>
                            <td className="sticky left-[19rem] z-30 bg-slate-100 px-2 py-2.5 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]"></td>
                            <td colSpan={5} className="px-2 py-2.5"></td>
                            <td className="px-2 py-2.5 text-right font-mono text-emerald-700 bg-emerald-100 border-l-2 border-l-emerald-200">{fmt(totals.re)}</td>
                            <td className="px-2 py-2.5 bg-emerald-100"></td>
                            <td className="px-2 py-2.5 bg-emerald-100"></td>
                            <td className="px-2 py-2.5 text-right font-mono text-blue-700 bg-blue-100 border-l-2 border-l-blue-200">{fmt(totals.be1)}</td>
                            <td className="px-2 py-2.5 bg-blue-100"></td>
                            <td className="px-2 py-2.5 text-right font-mono text-blue-700 bg-blue-100">{fmt(totals.be2)}</td>
                            <td className="px-2 py-2.5 text-right font-mono text-blue-700 bg-blue-100">{fmt(totals.be3)}</td>
                            <td colSpan={2} className="px-2 py-2.5 bg-violet-100 border-l-2 border-l-violet-200 text-center text-violet-700 font-mono">{totals.ddos}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BCOCompiledView({ schemes = [], onBack, onSubmitToVerifier }) {
    const [selectedSchemeCode, setSelectedSchemeCode] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [search, setSearch] = useState('');

    const allCompiledData = useMemo(() => getBcoCompiledData(), []);

    // Filter to selected scheme + apply search within that scheme
    const schemeRows = useMemo(() => {
        if (!selectedSchemeCode) return [];
        const baseRows = allCompiledData.filter((r) => r.schemeCode === selectedSchemeCode);
        const q = search.toLowerCase().trim();
        if (!q) return baseRows;
        return baseRows.filter((r) =>
            r.budgetHead?.toLowerCase().includes(q) ||
            r.schemeNomenclature?.toLowerCase().includes(q) ||
            r.demandNo?.toLowerCase().includes(q) ||
            r.majorHead?.toLowerCase().includes(q) ||
            r.subMajorHead?.toLowerCase().includes(q) ||
            r.minorHead?.toLowerCase().includes(q) ||
            r.segmentHead?.toLowerCase().includes(q) ||
            r.objectHead?.toLowerCase().includes(q) ||
            r.detailHead?.toLowerCase().includes(q)
        );
    }, [allCompiledData, selectedSchemeCode, search]);

    // Schemes that actually have compiled data (for filled-state indicator)
    const filledSchemeCodes = useMemo(
        () => new Set(allCompiledData.map((r) => r.schemeCode)),
        [allCompiledData]
    );

    const handleSubmit = async () => {
        setSubmitting(true);
        try {
            await onSubmitToVerifier?.(allCompiledData);
        } finally {
            setSubmitting(false);
        }
    };

    const selectedScheme = schemes.find((s) => s.code === selectedSchemeCode);

    return (
        <div className="space-y-4">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs">
                <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-slate-600 hover:text-slate-900 h-7 px-2">
                    <ArrowLeft size={14} /> Back to DDO List
                </Button>
                <span className="text-slate-300">/</span>
                <span className="text-slate-500 font-medium">Step 3 of 3 — Final Compilation</span>
            </div>

            {/* Hero strip */}
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-xl px-5 py-3.5 flex items-start gap-3">
                <div className="p-1.5 bg-blue-100 rounded-lg mt-0.5 flex-shrink-0">
                    <FileSpreadsheet size={16} className="text-blue-700" />
                </div>
                <div className="flex-1">
                    <p className="text-sm font-semibold text-blue-900">
                        Compiled Budget Estimates — Ready for Verifier
                    </p>
                    <p className="text-xs text-blue-700 mt-0.5">
                        Select a scheme to view its compiled budget lines. Values are aggregated across every DDO submission the BCO has accepted.
                    </p>
                </div>
            </div>

            {/* Scheme selector */}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5">
                <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide mb-3">
                    Select a Scheme to View Compiled Data
                </p>
                <SchemeSelector
                    schemes={schemes}
                    selectedScheme={selectedSchemeCode}
                    filledSchemes={filledSchemeCodes}
                    onSchemeSelect={setSelectedSchemeCode}
                />
            </div>

            {/* Empty state */}
            {!selectedSchemeCode && (
                <div className="bg-white rounded-xl border border-dashed border-slate-300 py-16 text-center">
                    <FileSpreadsheet size={36} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-medium text-slate-500">Select a scheme above to see its compiled budget lines</p>
                    <p className="text-xs text-slate-400 mt-1">
                        The same table layout as the review screen — but figures here are aggregated across all accepted DDOs.
                    </p>
                </div>
            )}

            {/* Search + table */}
            {selectedSchemeCode && (
                <>
                    {/* Sub-header for current scheme */}
                    <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3 flex items-center justify-between gap-4 flex-wrap">
                        <div>
                            <h2 className="text-sm font-bold text-slate-900">
                                <span className="font-mono text-blue-700 mr-1.5">({selectedSchemeCode})</span>
                                {selectedScheme?.name?.replace(/\(\d+\)\s*/, '') || selectedScheme?.name}
                            </h2>
                            <p className="text-[11px] text-slate-500 mt-0.5">
                                Compiled view — same table layout as the review screen, with values summed across all accepted DDO submissions.
                            </p>
                        </div>
                        <div className="relative w-72">
                            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                            <Input
                                placeholder="Search within scheme…"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="pl-9 h-9 text-sm border-slate-200"
                            />
                            {search && (
                                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                                    <X size={13} />
                                </button>
                            )}
                        </div>
                    </div>

                    <CompiledTable rows={schemeRows} />
                </>
            )}

            {/* Sticky bottom action bar with Send to Verifier */}
            <div className="sticky bottom-4 z-30 bg-white rounded-xl border border-slate-200 shadow-lg px-5 py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4 text-sm text-slate-600">
                    {selectedSchemeCode ? (
                        <>
                            <span>
                                <strong className="text-slate-900">{schemeRows.length}</strong> compiled line{schemeRows.length !== 1 ? 's' : ''} in this scheme
                            </span>
                            <span className="text-slate-300">|</span>
                            <span>
                                <strong className="text-slate-900">{filledSchemeCodes.size}</strong> total schemes ready for verifier
                            </span>
                        </>
                    ) : (
                        <span>
                            <strong className="text-slate-900">{filledSchemeCodes.size}</strong> scheme{filledSchemeCodes.size !== 1 ? 's' : ''} compiled · <strong className="text-slate-900">{allCompiledData.length}</strong> total budget lines
                        </span>
                    )}
                </div>
                <Button
                    size="lg"
                    className="gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6"
                    onClick={handleSubmit}
                    disabled={submitting || allCompiledData.length === 0}
                >
                    {submitting ? (
                        <>
                            <div className="h-3 w-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Sending…
                        </>
                    ) : (
                        <>
                            <Send size={16} /> Send to Verifier
                        </>
                    )}
                </Button>
            </div>
        </div>
    );
}
