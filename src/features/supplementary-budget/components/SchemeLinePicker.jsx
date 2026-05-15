import { useMemo, useState } from 'react';
import {
    ArrowRight,
    CheckSquare,
    FileSpreadsheet,
    Layers,
    Search,
    Square,
    Tag,
    TrendingUp,
    X,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Checkbox } from '@/features/budget-expenditure/components/primitives/checkbox';
import { SchemeSelector } from '@/features/budget-expenditure/components/grid/SchemeSelector';
import { cn } from '@/lib/utils';
import { MOCK_HISTORICAL_DATA } from '@/features/budget-expenditure/data/mockData';

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Indian grouping: 9,37,99,053  (last 3, then groups of 2). */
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

function getBudgetEstimate(lineId) {
    const h = MOCK_HISTORICAL_DATA.find((d) => d.budgetLineItemId === lineId);
    return h ? (h.currentYearBE / 1e2) : 0; // in ₹ Thousands
}

function getActualExp(lineId) {
    const h = MOCK_HISTORICAL_DATA.find((d) => d.budgetLineItemId === lineId);
    return h ? (h.actualTillDate / 1e2) : 0;
}

// ─── Main component ───────────────────────────────────────────────────────────

/**
 * Step 1 of Supplementary Budget — Scheme & Budget Line Selection.
 *
 * LEFT: Scheme selector + budget lines table with search, checkboxes,
 *       and per-line budget figures for context.
 * RIGHT: Live summary of all selected lines, grouped by scheme,
 *        with Proceed button.
 */
export function SchemeLinePicker({
    schemes = [],
    selectedSchemeCode,
    budgetLinesByScheme = {},
    budgetLinesLoading = false,
    selectedLinesByScheme = {},
    onSchemeSelect,
    onToggleLine,
    onToggleAllForScheme,
    onProceed,
}) {
    const [search, setSearch] = useState('');

    const currentLines = budgetLinesByScheme[selectedSchemeCode] || [];
    const currentSelected = selectedLinesByScheme[selectedSchemeCode] || new Set();
    const selectedScheme = schemes.find((s) => s.code === selectedSchemeCode);

    const filteredLines = useMemo(() =>
        currentLines.filter((l) => {
            const q = search.toLowerCase();
            return (
                !q ||
                l.budgetHead?.toLowerCase().includes(q) ||
                l.scheme?.toLowerCase().includes(q) ||
                l.schemeNomenclature?.toLowerCase().includes(q) ||
                l.objectHead?.toLowerCase().includes(q) ||
                l.detailHead?.toLowerCase().includes(q)
            );
        }),
        [currentLines, search]
    );

    const allCurrentSelected =
        filteredLines.length > 0 && filteredLines.every((l) => currentSelected.has(l.id));

    // Aggregate selected across all schemes
    const allSelectedEntries = useMemo(() =>
        Object.entries(selectedLinesByScheme).flatMap(([schemeCode, lineSet]) => {
            const lines = budgetLinesByScheme[schemeCode] || [];
            return lines
                .filter((l) => lineSet.has(l.id))
                .map((l) => ({ schemeCode, line: l }));
        }),
        [selectedLinesByScheme, budgetLinesByScheme]
    );
    const totalSelected = allSelectedEntries.length;

    const filledSchemes = useMemo(() =>
        new Set(
            Object.keys(selectedLinesByScheme).filter(
                (k) => (selectedLinesByScheme[k]?.size || 0) > 0
            )
        ),
        [selectedLinesByScheme]
    );

    // Group summary by scheme
    const summaryByScheme = useMemo(() => {
        const g = {};
        allSelectedEntries.forEach(({ schemeCode, line }) => {
            if (!g[schemeCode]) g[schemeCode] = [];
            g[schemeCode].push(line);
        });
        return g;
    }, [allSelectedEntries]);

    const schemeName = (code) => {
        const s = schemes.find((s) => s.code === code);
        return s ? s.name.replace(/\(\d+\)\s*/, '') : code;
    };

    // ─── Render ────────────────────────────────────────────────────────────

    return (
        <div className="flex gap-5 items-start min-h-0">
            {/* ══ LEFT: Selection panel ══════════════════════════════════════ */}
            <div className="flex-1 min-w-0 flex flex-col gap-4">

                {/* Scheme selector card — no overflow-hidden so the dropdown can escape */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
                    <div className="px-5 pt-4 pb-3 border-b border-slate-100">
                        <div className="flex items-start gap-3">
                            <div className="p-2 bg-blue-50 rounded-xl flex-shrink-0">
                                <Layers size={18} className="text-blue-600" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">Step 1 — Select a Scheme</h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Choose a scheme to view its budget lines. You can switch between schemes and select lines from multiple schemes.
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="px-5 py-4">
                        <SchemeSelector
                            schemes={schemes}
                            selectedScheme={selectedSchemeCode}
                            filledSchemes={filledSchemes}
                            onSchemeSelect={onSchemeSelect}
                        />
                    </div>
                </div>

                {/* Budget lines card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                    {/* Card header */}
                    <div className="px-5 pt-4 pb-3 border-b border-slate-100">
                        <div className="flex items-start gap-3 mb-3">
                            <div className="p-2 bg-indigo-50 rounded-xl flex-shrink-0">
                                <FileSpreadsheet size={18} className="text-indigo-600" />
                            </div>
                            <div>
                                <h2 className="text-sm font-bold text-slate-900">
                                    Select Budget Lines for Supplementary Estimation
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    {selectedSchemeCode
                                        ? <>
                                            Showing budget lines under <span className="font-semibold text-slate-700">({selectedSchemeCode}) {schemeName(selectedSchemeCode)}</span>.
                                            Select the heads that require supplementary allocation in FY 2026-27.
                                            All values in <strong>₹ Thousands</strong>.
                                          </>
                                        : 'Select a scheme above to view its budget lines. Check the lines that need additional funding this financial year.'}
                                </p>
                            </div>
                        </div>

                        {selectedSchemeCode && (
                            <div className="flex items-center gap-3">
                                <div className="relative flex-1">
                                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                                    <Input
                                        placeholder="Search by budget head, scheme name, object head…"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        className="pl-9 h-9 text-sm border-slate-200 bg-slate-50"
                                    />
                                    {search && (
                                        <button
                                            onClick={() => setSearch('')}
                                            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                                        >
                                            <X size={13} />
                                        </button>
                                    )}
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-9 gap-1.5 text-xs font-medium text-blue-600 hover:bg-blue-50 flex-shrink-0"
                                    onClick={() => onToggleAllForScheme(selectedSchemeCode, filteredLines, allCurrentSelected)}
                                >
                                    {allCurrentSelected
                                        ? <><CheckSquare size={13} /> Deselect All</>
                                        : <><Square size={13} /> Select All</>}
                                </Button>
                                {currentSelected.size > 0 && (
                                    <span className="text-xs text-emerald-700 font-semibold bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex-shrink-0">
                                        {currentSelected.size} selected
                                    </span>
                                )}
                            </div>
                        )}
                    </div>

                    {/* Table / Empty states */}
                    {!selectedSchemeCode ? (
                        <div className="flex flex-col items-center justify-center py-20 text-center px-8">
                            <div className="w-16 h-16 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
                                <Layers size={28} className="text-slate-400" />
                            </div>
                            <p className="text-base font-semibold text-slate-600">Select a scheme to begin</p>
                            <p className="text-sm text-slate-400 mt-1 max-w-sm">
                                Choose a scheme from the pills above. Budget lines for that scheme will appear here for selection.
                            </p>
                        </div>
                    ) : budgetLinesLoading ? (
                        <div className="flex flex-col items-center justify-center py-16">
                            <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3" />
                            <p className="text-sm text-slate-500">Loading budget lines…</p>
                        </div>
                    ) : filteredLines.length === 0 ? (
                        <div className="py-14 text-center text-slate-400 text-sm">
                            {search ? 'No lines match your search.' : 'No budget lines found for this scheme.'}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gradient-to-r from-slate-50 to-slate-100 border-b border-slate-200">
                                        <th className="px-4 py-3 w-10">
                                            <Checkbox
                                                checked={allCurrentSelected}
                                                onCheckedChange={() => onToggleAllForScheme(selectedSchemeCode, filteredLines, allCurrentSelected)}
                                            />
                                        </th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide">#</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide">Budget Head</th>
                                        <th className="px-4 py-3 text-left text-[11px] font-bold text-slate-500 uppercase tracking-wide">Description</th>
                                        <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                                            BE (Curr. FY)
                                            <span className="block font-normal normal-case text-slate-400">(₹ 100s)</span>
                                        </th>
                                        <th className="px-4 py-3 text-right text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                                            Actual Exp.
                                            <span className="block font-normal normal-case text-slate-400">(₹ 100s)</span>
                                        </th>
                                        <th className="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wide">Object</th>
                                        <th className="px-4 py-3 text-center text-[11px] font-bold text-slate-500 uppercase tracking-wide">C/V</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredLines.map((line, i) => {
                                        const checked = currentSelected.has(line.id);
                                        const be = getBudgetEstimate(line.id);
                                        const exp = getActualExp(line.id);
                                        const utilization = be > 0 ? Math.min(100, (exp / be) * 100) : 0;
                                        return (
                                            <tr
                                                key={line.id}
                                                onClick={() => onToggleLine(selectedSchemeCode, line.id)}
                                                className={cn(
                                                    'cursor-pointer transition-colors group',
                                                    checked
                                                        ? 'bg-blue-50/70 hover:bg-blue-50'
                                                        : 'hover:bg-slate-50'
                                                )}
                                            >
                                                <td className="px-4 py-3.5 text-center">
                                                    <Checkbox
                                                        checked={checked}
                                                        onCheckedChange={() => onToggleLine(selectedSchemeCode, line.id)}
                                                        onClick={(e) => e.stopPropagation()}
                                                    />
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-400 text-xs font-medium">{i + 1}</td>
                                                <td className="px-4 py-3.5">
                                                    <code className={cn(
                                                        'text-xs font-mono font-bold tracking-wide px-2 py-0.5 rounded-md',
                                                        checked
                                                            ? 'bg-blue-100 text-blue-800'
                                                            : 'bg-slate-100 text-slate-700 group-hover:bg-slate-200'
                                                    )}>
                                                        {line.budgetHead}
                                                    </code>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="text-sm text-slate-800 font-medium truncate max-w-[220px]" title={line.schemeNomenclature || line.scheme}>
                                                        {line.schemeNomenclature || line.scheme}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    <span className="font-mono text-sm font-semibold text-slate-700">{be > 0 ? fmt(be) : '—'}</span>
                                                    {be > 0 && (
                                                        <div className="mt-1 w-full bg-slate-200 rounded-full h-1 overflow-hidden">
                                                            <div
                                                                className={cn(
                                                                    'h-full rounded-full transition-all',
                                                                    utilization > 90 ? 'bg-red-500' : utilization > 70 ? 'bg-amber-500' : 'bg-emerald-500'
                                                                )}
                                                                style={{ width: `${utilization}%` }}
                                                            />
                                                        </div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3.5 text-right">
                                                    <span className="font-mono text-sm text-slate-600">{exp > 0 ? fmt(exp) : '—'}</span>
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <span className="font-mono text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded">{line.objectHead}</span>
                                                </td>
                                                <td className="px-4 py-3.5 text-center">
                                                    <span className={cn(
                                                        'text-[11px] font-bold px-2 py-0.5 rounded',
                                                        line.chargedOrVoted === 'Charged'
                                                            ? 'bg-orange-100 text-orange-700'
                                                            : 'bg-slate-100 text-slate-600'
                                                    )}>
                                                        {line.chargedOrVoted === 'Charged' ? 'C' : 'V'}
                                                    </span>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}

                    {/* Table footer with stats */}
                    {selectedSchemeCode && filteredLines.length > 0 && (
                        <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                                {filteredLines.length} line{filteredLines.length !== 1 ? 's' : ''}
                                {search && ` matching "${search}"`}
                            </span>
                            <span className="text-xs text-slate-500">
                                {currentSelected.size > 0 && (
                                    <span className="text-emerald-600 font-semibold">{currentSelected.size} selected from this scheme</span>
                                )}
                            </span>
                        </div>
                    )}
                </div>
            </div>

            {/* ══ RIGHT: Summary + Proceed ═══════════════════════════════════ */}
            <div className="w-72 flex-shrink-0 flex flex-col gap-3 sticky top-4">
                {/* Stats chips */}
                <div className="grid grid-cols-2 gap-2">
                    <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
                        <p className="text-2xl font-bold text-slate-900">{totalSelected}</p>
                        <p className="text-[11px] text-slate-500 uppercase tracking-wide mt-0.5">Lines Selected</p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-3 text-center shadow-sm">
                        <p className="text-2xl font-bold text-blue-600">{Object.keys(summaryByScheme).length}</p>
                        <p className="text-[11px] text-slate-500 uppercase tracking-wide mt-0.5">Schemes</p>
                    </div>
                </div>

                {/* Summary card */}
                <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
                    <div className="px-4 py-3.5 border-b border-slate-100 bg-gradient-to-r from-blue-50 to-indigo-50">
                        <div className="flex items-center gap-2">
                            <Tag size={14} className="text-blue-600" />
                            <h3 className="text-sm font-bold text-blue-900">Selected Lines</h3>
                        </div>
                        <p className="text-[11px] text-blue-600 mt-0.5">
                            {totalSelected === 0
                                ? 'No lines selected yet'
                                : `${totalSelected} line${totalSelected !== 1 ? 's' : ''} ready for estimation`}
                        </p>
                    </div>

                    <div className="flex-1 overflow-y-auto max-h-[45vh] min-h-[120px]">
                        {totalSelected === 0 ? (
                            <div className="flex flex-col items-center justify-center py-10 px-4 text-center">
                                <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mb-2">
                                    <TrendingUp size={18} className="text-slate-400" />
                                </div>
                                <p className="text-xs text-slate-500 font-medium">Nothing selected yet</p>
                                <p className="text-[11px] text-slate-400 mt-1">
                                    Check budget lines in the table to add them here.
                                </p>
                            </div>
                        ) : (
                            <div className="p-3 space-y-3">
                                {Object.entries(summaryByScheme).map(([schemeCode, lines]) => (
                                    <div key={schemeCode}>
                                        <div className="flex items-center gap-1.5 mb-1.5">
                                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                                ({schemeCode})
                                            </span>
                                            <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded-full">
                                                {lines.length} line{lines.length !== 1 ? 's' : ''}
                                            </span>
                                        </div>
                                        <div className="space-y-1">
                                            {lines.map((line) => (
                                                <div
                                                    key={line.id}
                                                    className="flex items-start gap-2 group rounded-lg px-2 py-1.5 hover:bg-slate-50 transition-colors"
                                                >
                                                    <code className="text-[10px] font-mono text-slate-500 flex-shrink-0 mt-0.5 leading-tight">
                                                        {line.budgetHead?.split('-').slice(-2).join('-')}
                                                    </code>
                                                    <span className="text-[11px] text-slate-600 leading-tight flex-1 truncate" title={line.schemeNomenclature || line.scheme}>
                                                        {line.schemeNomenclature || line.scheme}
                                                    </span>
                                                    <button
                                                        className="flex-shrink-0 text-slate-200 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-all"
                                                        onClick={() => onToggleLine(schemeCode, line.id)}
                                                        title="Remove"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Proceed button */}
                    <div className="px-4 py-3.5 border-t border-slate-100 bg-slate-50">
                        <Button
                            className={cn(
                                'w-full gap-2 h-10 font-semibold transition-all',
                                totalSelected > 0
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                            )}
                            disabled={totalSelected === 0}
                            onClick={() => onProceed(allSelectedEntries)}
                        >
                            Proceed to Estimation
                            <ArrowRight size={15} />
                        </Button>
                        {totalSelected === 0 ? (
                            <p className="text-[11px] text-slate-400 text-center mt-1.5">
                                Select at least one budget line to proceed.
                            </p>
                        ) : (
                            <p className="text-[11px] text-emerald-600 text-center mt-1.5 font-medium">
                                {totalSelected} line{totalSelected !== 1 ? 's' : ''} from {Object.keys(summaryByScheme).length} scheme{Object.keys(summaryByScheme).length !== 1 ? 's' : ''} ready.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
