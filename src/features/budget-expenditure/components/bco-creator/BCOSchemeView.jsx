import { Fragment, useMemo, useState } from 'react';
import {
    AlertTriangle,
    Check,
    ChevronDown,
    ChevronRight,
    Columns,
    Eye,
    EyeOff,
    Filter,
    Palette,
    Plus,
    RotateCcw,
    Search,
    Sparkles,
    Trash2,
    X,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Checkbox } from '@/features/budget-expenditure/components/primitives/checkbox';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/features/budget-expenditure/components/primitives/popover';
import {
    formatCurrency,
    MOCK_HISTORICAL_DATA,
} from '@/features/budget-expenditure/data/mockData';
import { cn } from '@/lib/utils';
import { BCOSubmissionBadge } from './BCOSubmissionBadge';
import { BCOLineExpandedPanel } from './BCOLineExpandedPanel';

/**
 * Scheme-wise consolidation table — DDO TableBudgetGrid look-and-feel.
 *
 * Features:
 *  - Sticky left columns: Sr No, Budget Head, Detail Head.
 *  - Sticky header (with per-column filter + color picker) and sticky footer (Σ row).
 *  - Historical FY columns sourced from MOCK_HISTORICAL_DATA (BE/Exp prev/curr, etc.).
 *  - BCO-specific columns: nature, DDO accepted count, DDO aggregate vs. BCO editable.
 *  - Expandable row reveals BCOLineExpandedPanel (DDO submissions + non-submitted DDOs).
 *  - Column visibility / colour / search / filter parity with the DDO grid.
 */

const NATURE_BADGE = {
    capital: 'bg-purple-100 text-purple-700 border-purple-200',
    revenue: 'bg-blue-100 text-blue-700 border-blue-200',
    loan: 'bg-amber-100 text-amber-700 border-amber-200',
    public: 'bg-slate-100 text-slate-700 border-slate-200',
    unknown: 'bg-slate-100 text-slate-600 border-slate-200',
};

function natureFor(majorHead) {
    const c = String(majorHead || '').charAt(0);
    if (c === '4' || c === '5') return { kind: 'capital', label: 'Capital' };
    if (c === '2' || c === '3') return { kind: 'revenue', label: 'Revenue' };
    if (c === '6' || c === '7') return { kind: 'loan', label: 'Loan' };
    if (c === '8') return { kind: 'public', label: 'Public Account' };
    return { kind: 'unknown', label: 'Other' };
}

function getCurrentFY() {
    const today = new Date();
    return today.getMonth() >= 3 ? today.getFullYear() : today.getFullYear() - 1;
}
const currentFYStart = getCurrentFY();
const FY = {
    prev: `${currentFYStart - 1}-${String(currentFYStart).slice(2)}`,
    curr: `${currentFYStart}-${String(currentFYStart + 1).slice(2)}`,
    next: `${currentFYStart + 1}-${String(currentFYStart + 2).slice(2)}`,
    nextPlus1: `${currentFYStart + 2}-${String(currentFYStart + 3).slice(2)}`,
    nextPlus2: `${currentFYStart + 3}-${String(currentFYStart + 4).slice(2)}`,
};

const COLOR_OPTIONS = [
    { name: 'None', value: '' },
    { name: 'Blue', value: 'bg-blue-50' },
    { name: 'Green', value: 'bg-green-50' },
    { name: 'Yellow', value: 'bg-amber-50' },
    { name: 'Purple', value: 'bg-violet-50' },
    { name: 'Pink', value: 'bg-pink-50' },
    { name: 'Cyan', value: 'bg-cyan-50' },
    { name: 'Orange', value: 'bg-orange-50' },
    { name: 'Red', value: 'bg-red-50' },
    { name: 'Emerald', value: 'bg-emerald-50' },
];

function getHistory(lineId) {
    return MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === lineId);
}

export function BCOSchemeView({
    rows,
    totals,
    breach,
    committeeCapBreach,
    submissionsByLine,
    assignedDDOs,
    decisionsBySubmissionId,
    editsBySubmissionId,
    onPatchBreach,
    onPatchCapBreach,
    onAcceptAllForScheme,
    onOpenAddBudgetLine,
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
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedLineIds, setExpandedLineIds] = useState(() => new Set());
    const [visibleColumns, setVisibleColumns] = useState(
        () =>
            new Set([
                'expand',
                'srNo',
                'budgetHead',
                'detailHead',
                'nature',
                'ddoCount',
                'bePrev',
                'expPrev',
                'beCurr',
                'ddoAggBE1',
                'bcoRE',
                'bcoBE1',
                'bcoBE2',
                'bcoBE3',
                'remarks',
                'source',
                'actions',
            ])
    );
    const [columnFilters, setColumnFilters] = useState({});
    const [activeFilterColumn, setActiveFilterColumn] = useState(null);
    const [columnColors, setColumnColors] = useState({});
    const [showColorPicker, setShowColorPicker] = useState(null);

    const columns = [
        { key: 'expand', label: '', width: 'w-10 min-w-[2.5rem] max-w-[2.5rem]', sticky: true, system: true },
        { key: 'srNo', label: 'Sr.', width: 'w-12 min-w-[3rem] max-w-[3rem]', sticky: true },
        { key: 'budgetHead', label: 'Budget Head', width: 'w-64 min-w-[16rem] max-w-[16rem]', sticky: true },
        { key: 'detailHead', label: 'Detail Head Nomenclature', width: 'w-44 min-w-[11rem] max-w-[11rem]', sticky: true },
        { key: 'nature', label: 'Nature', width: 'w-24' },
        { key: 'ddoCount', label: 'DDO Acpt', width: 'w-24' },
        { key: 'bePrev', label: `BE\n(${FY.prev})\n(₹ ’000)`, width: 'w-28', numeric: true },
        { key: 'expPrev', label: `Exp.\n(${FY.prev})\n(₹ ’000)`, width: 'w-28', numeric: true },
        { key: 'beCurr', label: `BE\n(${FY.curr})\n(₹ ’000)`, width: 'w-28', numeric: true },
        { key: 'allotCurr', label: `Allot.\n(${FY.curr})\n(₹ ’000)`, width: 'w-28', numeric: true },
        { key: 'expCutoff', label: `Exp. Cutoff\n(₹ ’000)`, width: 'w-28', numeric: true },
        { key: 'ddoAggRE', label: 'DDO Σ RE\n(₹ ’000)', width: 'w-28', numeric: true },
        { key: 'ddoAggBE1', label: 'DDO Σ BE1\n(₹ ’000)', width: 'w-28', numeric: true },
        { key: 'bcoRE', label: `BCO RE *\n(${FY.curr})\n(₹ ’000)`, width: 'w-32 min-w-[8rem]', editable: true, numeric: true },
        { key: 'bcoBE1', label: `BCO BE1 *\n(${FY.next})\n(₹ ’000)`, width: 'w-32 min-w-[8rem]', editable: true, numeric: true },
        { key: 'bcoBE2', label: `BCO BE2 *\n(${FY.nextPlus1})\n(₹ ’000)`, width: 'w-32 min-w-[8rem]', editable: true, numeric: true },
        { key: 'bcoBE3', label: `BCO BE3 *\n(${FY.nextPlus2})\n(₹ ’000)`, width: 'w-32 min-w-[8rem]', editable: true, numeric: true },
        { key: 'remarks', label: 'BCO Remarks', width: 'w-48 min-w-[12rem]', editable: true },
        { key: 'source', label: 'Source', width: 'w-24' },
        { key: 'actions', label: 'Actions', width: 'w-32 min-w-[8rem]', system: true },
    ];

    const displayColumns = columns.filter((c) => visibleColumns.has(c.key));

    const filteredRows = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        return rows.filter((row) => {
            const matchesSearch =
                !q ||
                row.budgetHead?.toLowerCase().includes(q) ||
                row.schemeName?.toLowerCase().includes(q);
            const matchesColumn = Object.entries(columnFilters).every(([colKey, filterValue]) => {
                if (!filterValue) return true;
                let cellValue;
                switch (colKey) {
                    case 'budgetHead':
                        cellValue = row.budgetHead;
                        break;
                    case 'detailHead':
                        cellValue = row.schemeName;
                        break;
                    case 'nature':
                        cellValue = natureFor(row.majorHead).label;
                        break;
                    case 'source':
                        cellValue = row.consolidationSource;
                        break;
                    default:
                        cellValue = row[colKey];
                }
                return String(cellValue || '').toLowerCase().includes(filterValue.toLowerCase());
            });
            return matchesSearch && matchesColumn;
        });
    }, [rows, searchQuery, columnFilters]);

    const toggleExpand = (lineId) => {
        setExpandedLineIds((prev) => {
            const next = new Set(prev);
            if (next.has(lineId)) next.delete(lineId);
            else next.add(lineId);
            return next;
        });
    };

    const toggleColumn = (key) => {
        setVisibleColumns((prev) => {
            const next = new Set(prev);
            const col = columns.find((c) => c.key === key);
            if (col?.sticky || col?.system) return prev;
            if (next.has(key)) next.delete(key);
            else next.add(key);
            return next;
        });
    };

    const sums = useMemo(() => {
        const acc = {
            bePrev: 0,
            expPrev: 0,
            beCurr: 0,
            allotCurr: 0,
            expCutoff: 0,
            ddoAggRE: 0,
            ddoAggBE1: 0,
            bcoRE: 0,
            bcoBE1: 0,
            bcoBE2: 0,
            bcoBE3: 0,
        };
        filteredRows.forEach((r) => {
            const h = getHistory(r.lineId);
            acc.bePrev += (h?.fy1 || 0) / 1000;
            acc.expPrev += (h?.actualTillDate || 0) / 1000;
            acc.beCurr += (h?.currentYearBE || 0) / 1000;
            acc.allotCurr += (h?.currentYearBE || 0) / 1000;
            acc.expCutoff += (h?.actualTillDate || 0) / 1000;
            // ddo aggregates approximated from line's "accepted total" which is already in Thousands
            acc.bcoRE += Number(r.consolidatedRE || 0);
            acc.bcoBE1 += Number(r.consolidatedBE1 || 0);
            acc.bcoBE2 += Number(r.consolidatedBE2 || 0);
            acc.bcoBE3 += Number(r.consolidatedBE3 || 0);
        });
        return acc;
    }, [filteredRows]);

    const exceedsCeiling =
        Boolean(totals?.exceedsTotal) ||
        Boolean(totals?.exceedsCapital) ||
        Boolean(totals?.exceedsRevenue);
    const exceedsCap = Boolean(totals?.exceedsYearlyCap);
    const hasGlobalWarning = exceedsCeiling || exceedsCap;

    return (
        <div
            className="bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col"
            style={{ fontFamily: 'var(--font-sans)' }}
        >
            {/* Toolbar */}
            <div className="px-4 py-3 border-b border-slate-200 flex items-center gap-3 bg-slate-50 flex-wrap">
                <div className="flex-1 min-w-[220px]">
                    <h3 className="text-sm font-semibold text-slate-900">
                        Scheme-wise Consolidation
                    </h3>
                    <p className="text-[11px] text-slate-500">
                        Edit BCO consolidated figures inline. Expand any row to review and act on DDO submissions.
                    </p>
                </div>
                <div className="relative w-64">
                    <Search
                        size={14}
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <Input
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 h-9 text-sm"
                        placeholder="Search budget head / scheme"
                    />
                </div>
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-2 h-9">
                            <Columns size={14} /> Columns
                            <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                                {visibleColumns.size}/{columns.length}
                            </span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-3" align="end">
                        <div className="flex items-center justify-between mb-2">
                            <h4 className="font-semibold text-sm text-slate-900">Toggle Columns</h4>
                            <div className="flex gap-1">
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() => setVisibleColumns(new Set(columns.map((c) => c.key)))}
                                >
                                    <Eye size={12} className="mr-1" /> All
                                </Button>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-7 text-xs"
                                    onClick={() =>
                                        setVisibleColumns(
                                            new Set(
                                                columns
                                                    .filter((c) => c.sticky || c.editable || c.system)
                                                    .map((c) => c.key)
                                            )
                                        )
                                    }
                                >
                                    <EyeOff size={12} className="mr-1" /> Essential
                                </Button>
                            </div>
                        </div>
                        <div className="border-t border-slate-100 pt-2 max-h-64 overflow-y-auto space-y-1">
                            {columns.map((col) => (
                                <label
                                    key={col.key}
                                    className={cn(
                                        'flex items-center gap-2 p-1.5 rounded cursor-pointer hover:bg-slate-50',
                                        (col.sticky || col.system) && 'bg-blue-50'
                                    )}
                                >
                                    <Checkbox
                                        checked={visibleColumns.has(col.key)}
                                        onCheckedChange={() => toggleColumn(col.key)}
                                        disabled={col.sticky || col.system}
                                    />
                                    <span
                                        className={cn(
                                            'text-xs flex-1',
                                            col.sticky || col.system
                                                ? 'text-blue-700 font-medium'
                                                : 'text-slate-700'
                                        )}
                                    >
                                        {col.label.replace(/\n/g, ' ').trim() || '—'}
                                    </span>
                                    {col.sticky && (
                                        <span className="text-[10px] text-blue-600 bg-blue-100 px-1 py-0.5 rounded">
                                            Fixed
                                        </span>
                                    )}
                                    {col.editable && (
                                        <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1 py-0.5 rounded">
                                            Input
                                        </span>
                                    )}
                                </label>
                            ))}
                        </div>
                    </PopoverContent>
                </Popover>
                <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 border-emerald-500 text-emerald-700 hover:bg-emerald-50 h-9"
                    onClick={onAcceptAllForScheme}
                >
                    <Check size={14} />
                    Accept All
                </Button>
                <Button
                    size="sm"
                    className="gap-1 bg-blue-600 hover:bg-blue-700 h-9"
                    onClick={onOpenAddBudgetLine}
                >
                    <Plus size={14} />
                    Add New HoA
                </Button>
            </div>

            {/* Table */}
            <div className="overflow-auto max-h-[62vh]">
                <table className="w-full text-sm border-collapse [&_th]:border-r [&_th]:border-slate-200 [&_td]:border-r [&_td]:border-slate-200 border-x border-slate-200 bg-white">
                    <thead className="sticky top-0 z-20 shadow-sm border-b-2 border-slate-300">
                        <tr>
                            {displayColumns.map((col) => {
                                const isExpand = col.key === 'expand';
                                const isSrNo = col.key === 'srNo';
                                const isBudgetHead = col.key === 'budgetHead';
                                const isDetailHead = col.key === 'detailHead';
                                const stickyLeft = isExpand
                                    ? 'left-0'
                                    : isSrNo
                                      ? 'left-10'
                                      : isBudgetHead
                                        ? 'left-[5.5rem]'
                                        : isDetailHead
                                          ? 'left-[21.5rem]'
                                          : '';
                                const hasFilter = columnFilters[col.key];
                                const columnColor = columnColors[col.key] || '';
                                return (
                                    <th
                                        key={col.key}
                                        className={cn(
                                            'px-2 py-2 text-left text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-r border-slate-300 align-top',
                                            col.width,
                                            col.sticky &&
                                                `sticky ${stickyLeft} z-30 bg-slate-100 shadow-[inset_-1px_0_0_0_#cbd5e1]`,
                                            col.editable && !col.sticky && 'bg-[#EFF6FF]',
                                            !col.sticky && !col.editable && !columnColor && 'bg-slate-50',
                                            columnColor &&
                                                !col.sticky &&
                                                columnColor.replace('-50', '-100')
                                        )}
                                    >
                                        <div className="flex flex-col gap-1.5 w-full">
                                            <div className="flex items-start gap-1 w-full min-h-[2.5rem]">
                                                <span
                                                    className="whitespace-pre-line break-words w-full leading-[1.25] text-slate-900"
                                                    title={col.label}
                                                >
                                                    {col.label}
                                                </span>
                                                {!col.system && !isExpand && (
                                                    <div className="flex items-center gap-0.5 ml-auto flex-shrink-0">
                                                        <button
                                                            onClick={() =>
                                                                setActiveFilterColumn(
                                                                    activeFilterColumn === col.key
                                                                        ? null
                                                                        : col.key
                                                                )
                                                            }
                                                            className={cn(
                                                                'p-0.5 rounded hover:bg-slate-200',
                                                                hasFilter && 'text-indigo-600 bg-indigo-50'
                                                            )}
                                                            title="Filter column"
                                                        >
                                                            <Filter size={10} className="text-indigo-500" />
                                                        </button>
                                                        <button
                                                            onClick={() =>
                                                                setShowColorPicker(
                                                                    showColorPicker === col.key
                                                                        ? null
                                                                        : col.key
                                                                )
                                                            }
                                                            className={cn(
                                                                'p-0.5 rounded hover:bg-slate-200',
                                                                columnColor && 'text-pink-600 bg-pink-50'
                                                            )}
                                                            title="Colour column"
                                                        >
                                                            <Palette size={10} className="text-pink-500" />
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            {activeFilterColumn === col.key && (
                                                <div className="flex items-center gap-1">
                                                    <Input
                                                        type="text"
                                                        value={columnFilters[col.key] || ''}
                                                        onChange={(e) =>
                                                            setColumnFilters((p) => ({
                                                                ...p,
                                                                [col.key]: e.target.value,
                                                            }))
                                                        }
                                                        placeholder="Filter…"
                                                        className="h-6 text-[11px] bg-white"
                                                        autoFocus
                                                    />
                                                    {columnFilters[col.key] && (
                                                        <button
                                                            onClick={() =>
                                                                setColumnFilters((p) => {
                                                                    const x = { ...p };
                                                                    delete x[col.key];
                                                                    return x;
                                                                })
                                                            }
                                                            className="p-0.5 rounded hover:bg-red-100 text-red-500"
                                                        >
                                                            <X size={10} />
                                                        </button>
                                                    )}
                                                </div>
                                            )}
                                            {showColorPicker === col.key && (
                                                <div className="flex flex-wrap gap-1 p-1 bg-white rounded shadow border">
                                                    {COLOR_OPTIONS.map((color) => (
                                                        <button
                                                            key={color.name}
                                                            onClick={() => {
                                                                setColumnColors((p) => ({
                                                                    ...p,
                                                                    [col.key]: color.value,
                                                                }));
                                                                setShowColorPicker(null);
                                                            }}
                                                            className={cn(
                                                                'w-5 h-5 rounded border-2',
                                                                color.value || 'bg-white',
                                                                columnColor === color.value
                                                                    ? 'border-blue-500 ring-1 ring-blue-300'
                                                                    : 'border-slate-200'
                                                            )}
                                                            title={color.name}
                                                        />
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </th>
                                );
                            })}
                        </tr>
                    </thead>
                    <tbody>
                        {hasGlobalWarning && (
                            <tr>
                                <td
                                    colSpan={displayColumns.length}
                                    className={cn(
                                        'px-3 py-2 text-xs font-medium border-b',
                                        exceedsCeiling
                                            ? 'bg-red-50 text-red-800 border-red-200'
                                            : 'bg-amber-50 text-amber-800 border-amber-200'
                                    )}
                                >
                                    <div className="flex items-center gap-2">
                                        <AlertTriangle size={14} />
                                        <span>
                                            {exceedsCeiling
                                                ? 'Ceiling exceeded at BCO level (Total/Capital/Revenue). All rows are highlighted.'
                                                : 'Committee Year-wise Cap exceeded. All rows are highlighted.'}
                                        </span>
                                    </div>
                                </td>
                            </tr>
                        )}
                        {filteredRows.map((row, rowIdx) => {
                            const lineSubs = submissionsByLine[row.lineId] || [];
                            const expanded = expandedLineIds.has(row.lineId);
                            const nature = natureFor(row.majorHead);
                            const history = getHistory(row.lineId);
                            const ddoAggRE = lineSubs
                                .filter((s) => decisionsBySubmissionId[s.id] === 'accepted')
                                .reduce((a, s) => a + Number(s.reviseEstimateCY || 0), 0);
                            const ddoAggBE1 = lineSubs
                                .filter((s) => decisionsBySubmissionId[s.id] === 'accepted')
                                .reduce((a, s) => a + Number(s.budgetEstimateNextYear || 0), 0);

                            const isManual = row.consolidationSource === 'manual';
                            const isSystem = row.consolidationSource === 'system';

                            const rowBg = hasGlobalWarning
                                ? exceedsCeiling
                                    ? 'bg-red-50'
                                    : 'bg-amber-50'
                                : rowIdx % 2 === 0
                                  ? 'bg-white'
                                  : 'bg-slate-50';

                            const cellNumeric = (val) =>
                                Number(val || 0).toLocaleString('en-IN');

                            const renderCell = (colKey) => {
                                const cc = columnColors[colKey] || '';
                                switch (colKey) {
                                    case 'expand':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-1 py-2 sticky left-0 z-10 text-center shadow-[inset_-1px_0_0_0_#cbd5e1]',
                                                    rowBg
                                                )}
                                            >
                                                <button
                                                    onClick={() => toggleExpand(row.lineId)}
                                                    className="p-1 text-slate-500 hover:text-slate-800"
                                                >
                                                    {expanded ? (
                                                        <ChevronDown size={14} />
                                                    ) : (
                                                        <ChevronRight size={14} />
                                                    )}
                                                </button>
                                            </td>
                                        );
                                    case 'srNo':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 sticky left-10 z-10 font-bold text-blue-600 text-center shadow-[inset_-1px_0_0_0_#cbd5e1]',
                                                    rowBg
                                                )}
                                            >
                                                {rowIdx + 1}
                                            </td>
                                        );
                                    case 'budgetHead':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 sticky left-[5.5rem] z-10 shadow-[inset_-1px_0_0_0_#cbd5e1]',
                                                    rowBg
                                                )}
                                            >
                                                <code className="text-[12px] font-semibold text-slate-900 block break-all leading-snug">
                                                    {row.budgetHead}
                                                </code>
                                                {row.isNewLine && (
                                                    <span className="mt-0.5 inline-block text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200">
                                                        New • Token ₹{row.tokenAmount}K
                                                    </span>
                                                )}
                                            </td>
                                        );
                                    case 'detailHead':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 sticky left-[21.5rem] z-10 text-sm text-slate-700 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]',
                                                    rowBg
                                                )}
                                            >
                                                <div className="whitespace-normal break-words leading-tight">
                                                    {row.schemeName}
                                                </div>
                                            </td>
                                        );
                                    case 'nature':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-center text-xs',
                                                    cc
                                                )}
                                            >
                                                <span
                                                    className={cn(
                                                        'px-1.5 py-0.5 rounded border',
                                                        NATURE_BADGE[nature.kind]
                                                    )}
                                                >
                                                    {nature.label}
                                                </span>
                                            </td>
                                        );
                                    case 'ddoCount':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn('px-2 py-2 text-center', cc)}
                                            >
                                                <span
                                                    className={cn(
                                                        'inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium',
                                                        row.acceptedCount === row.ddoSubmissionCount &&
                                                            row.ddoSubmissionCount > 0
                                                            ? 'bg-emerald-100 text-emerald-700'
                                                            : 'bg-amber-100 text-amber-700'
                                                    )}
                                                >
                                                    {row.acceptedCount}/{row.ddoSubmissionCount}
                                                </span>
                                            </td>
                                        );
                                    case 'bePrev':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-700',
                                                    cc
                                                )}
                                            >
                                                {formatCurrency((history?.fy1 || 0) / 1000)}
                                            </td>
                                        );
                                    case 'expPrev':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-700',
                                                    cc
                                                )}
                                            >
                                                {formatCurrency((history?.actualTillDate || 0) / 1000)}
                                            </td>
                                        );
                                    case 'beCurr':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-700',
                                                    cc
                                                )}
                                            >
                                                {formatCurrency((history?.currentYearBE || 0) / 1000)}
                                            </td>
                                        );
                                    case 'allotCurr':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-700',
                                                    cc
                                                )}
                                            >
                                                {formatCurrency((history?.currentYearBE || 0) / 1000)}
                                            </td>
                                        );
                                    case 'expCutoff':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-700',
                                                    cc
                                                )}
                                            >
                                                {formatCurrency((history?.actualTillDate || 0) / 1000)}
                                            </td>
                                        );
                                    case 'ddoAggRE':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-600 italic',
                                                    cc
                                                )}
                                            >
                                                {cellNumeric(ddoAggRE)}
                                            </td>
                                        );
                                    case 'ddoAggBE1':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-2 py-2 text-right text-xs font-mono text-slate-600 italic',
                                                    cc
                                                )}
                                            >
                                                {cellNumeric(ddoAggBE1)}
                                            </td>
                                        );
                                    case 'bcoRE':
                                    case 'bcoBE1':
                                    case 'bcoBE2':
                                    case 'bcoBE3': {
                                        const fieldMap = {
                                            bcoRE: 're',
                                            bcoBE1: 'be1',
                                            bcoBE2: 'be2',
                                            bcoBE3: 'be3',
                                        };
                                        const valMap = {
                                            bcoRE: row.consolidatedRE,
                                            bcoBE1: row.consolidatedBE1,
                                            bcoBE2: row.consolidatedBE2,
                                            bcoBE3: row.consolidatedBE3,
                                        };
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn(
                                                    'px-1 py-1 bg-blue-50/40',
                                                    isManual && 'bg-blue-100/60',
                                                    isSystem && 'bg-violet-100/60'
                                                )}
                                            >
                                                <Input
                                                    type="number"
                                                    value={valMap[colKey] || ''}
                                                    onChange={(e) =>
                                                        onSetConsolidatedLine(row.lineId, {
                                                            [fieldMap[colKey]]: Number(
                                                                e.target.value || 0
                                                            ),
                                                        })
                                                    }
                                                    placeholder="0"
                                                    className="h-8 text-right text-xs font-mono border-blue-200 focus:border-blue-400 bg-white"
                                                />
                                            </td>
                                        );
                                    }
                                    case 'remarks':
                                        return (
                                            <td key={colKey} className="px-1 py-1 bg-blue-50/40">
                                                <Input
                                                    value={row.remarks}
                                                    onChange={(e) =>
                                                        onSetConsolidatedLine(row.lineId, {
                                                            remarks: e.target.value,
                                                        })
                                                    }
                                                    className="h-8 text-xs"
                                                    placeholder="BCO remarks"
                                                />
                                            </td>
                                        );
                                    case 'source':
                                        return (
                                            <td
                                                key={colKey}
                                                className={cn('px-2 py-2 text-center', cc)}
                                            >
                                                <BCOSubmissionBadge
                                                    status={
                                                        isManual
                                                            ? 'in_progress'
                                                            : isSystem
                                                              ? 'system_generated'
                                                              : 'accepted'
                                                    }
                                                />
                                            </td>
                                        );
                                    case 'actions':
                                        return (
                                            <td key={colKey} className="px-1 py-1 text-center">
                                                <div className="flex items-center justify-center gap-1">
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-6 px-1.5 text-emerald-700"
                                                        onClick={() => onAcceptAllForLine(row.lineId)}
                                                        title="Accept all DDO submissions"
                                                    >
                                                        <Check size={12} />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-6 px-1.5 text-violet-700"
                                                        onClick={() => onGenerateAtBCOLevel(row.lineId)}
                                                        title="System estimate at BCO level"
                                                    >
                                                        <Sparkles size={12} />
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        variant="ghost"
                                                        className="h-6 px-1.5 text-amber-700"
                                                        onClick={() => onResetConsolidatedLine(row.lineId)}
                                                        title="Reset BCO override"
                                                    >
                                                        <RotateCcw size={12} />
                                                    </Button>
                                                    {row.isNewLine && (
                                                        <Button
                                                            size="sm"
                                                            variant="ghost"
                                                            className="h-6 px-1.5 text-red-700"
                                                            onClick={() =>
                                                                onRemoveNewBudgetLine(row.lineId)
                                                            }
                                                            title="Remove new budget line"
                                                        >
                                                            <Trash2 size={12} />
                                                        </Button>
                                                    )}
                                                </div>
                                            </td>
                                        );
                                    default:
                                        return <td key={colKey} />;
                                }
                            };

                            return (
                                <Fragment key={row.lineId}>
                                    <tr
                                        className={cn(
                                            'border-b border-slate-100 hover:bg-slate-100 transition-colors',
                                            rowBg
                                        )}
                                    >
                                        {displayColumns.map((col) => renderCell(col.key))}
                                    </tr>
                                    {expanded && (
                                        <tr>
                                            <td
                                                colSpan={displayColumns.length}
                                                className="p-0 border-b border-slate-200"
                                            >
                                                <BCOLineExpandedPanel
                                                    lineId={row.lineId}
                                                    submissions={lineSubs}
                                                    assignedDDOs={assignedDDOs}
                                                    decisionsBySubmissionId={decisionsBySubmissionId}
                                                    editsBySubmissionId={editsBySubmissionId}
                                                    onSetDecision={onSetDecision}
                                                    onEditSubmission={onEditSubmission}
                                                    onResetSubmissionEdits={onResetSubmissionEdits}
                                                    onDiscardSubmission={onDiscardSubmission}
                                                    onGenerateForDDO={onGenerateForDDO}
                                                />
                                            </td>
                                        </tr>
                                    )}
                                </Fragment>
                            );
                        })}
                        {filteredRows.length === 0 && (
                            <tr>
                                <td
                                    colSpan={displayColumns.length}
                                    className="px-3 py-8 text-center text-slate-500 italic"
                                >
                                    No budget lines match the current filters.
                                </td>
                            </tr>
                        )}
                    </tbody>
                    <tfoot className="bg-slate-100 sticky bottom-0 z-20 border-t-2 border-slate-300">
                        <tr>
                            {displayColumns.map((col) => {
                                const isExpand = col.key === 'expand';
                                const isSrNo = col.key === 'srNo';
                                const isBudgetHead = col.key === 'budgetHead';
                                const isDetailHead = col.key === 'detailHead';
                                const stickyLeft = isExpand
                                    ? 'left-0'
                                    : isSrNo
                                      ? 'left-10'
                                      : isBudgetHead
                                        ? 'left-[5.5rem]'
                                        : isDetailHead
                                          ? 'left-[21.5rem]'
                                          : '';
                                const isNumeric = columns.find((c) => c.key === col.key)?.numeric;
                                let value = null;
                                if (isExpand) value = null;
                                else if (isSrNo) value = <span className="text-slate-600">Σ</span>;
                                else if (isBudgetHead)
                                    value = (
                                        <span className="text-slate-600">
                                            {filteredRows.length} lines
                                        </span>
                                    );
                                else if (isNumeric && sums[col.key] !== undefined)
                                    value = (
                                        <span className="text-slate-900 font-mono">
                                            {formatCurrency(sums[col.key])}
                                        </span>
                                    );
                                return (
                                    <td
                                        key={col.key}
                                        className={cn(
                                            'px-2 py-2 text-[11px] font-bold text-slate-800 bg-slate-100',
                                            isNumeric && 'text-right',
                                            col.sticky &&
                                                `sticky ${stickyLeft} z-30 shadow-[inset_-1px_0_0_0_#cbd5e1]`
                                        )}
                                    >
                                        {value}
                                    </td>
                                );
                            })}
                        </tr>
                        <tr>
                            <td
                                colSpan={displayColumns.length}
                                className="px-3 py-2 text-[11px] bg-slate-50 border-t border-slate-200"
                            >
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    <div className="text-slate-700">
                                        <span className="font-semibold">Total BE1:</span>{' '}
                                        {Number(totals?.total || 0).toLocaleString('en-IN')}
                                    </div>
                                    <div className="text-slate-700">
                                        <span className="font-semibold">Total Ceiling:</span>{' '}
                                        {Number(totals?.ceilings?.total || 0).toLocaleString('en-IN')}
                                    </div>
                                    <div className="text-slate-700">
                                        <span className="font-semibold">Capital / Ceiling:</span>{' '}
                                        {Number(totals?.capital || 0).toLocaleString('en-IN')} /{' '}
                                        {Number(totals?.ceilings?.capital || 0).toLocaleString('en-IN')}
                                    </div>
                                    <div className="text-slate-700">
                                        <span className="font-semibold">Revenue / Ceiling:</span>{' '}
                                        {Number(totals?.revenue || 0).toLocaleString('en-IN')} /{' '}
                                        {Number(totals?.ceilings?.revenue || 0).toLocaleString('en-IN')}
                                    </div>
                                </div>
                            </td>
                        </tr>
                        {(exceedsCeiling || exceedsCap) && (
                            <tr>
                                <td
                                    colSpan={displayColumns.length}
                                    className={cn(
                                        'px-3 py-2 text-[11px] border-t',
                                        exceedsCeiling
                                            ? 'bg-red-50 border-red-200'
                                            : 'bg-amber-50 border-amber-200'
                                    )}
                                >
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                                        {exceedsCeiling && (
                                            <Input
                                                type="number"
                                                value={breach?.extraAmount || 0}
                                                onChange={(e) =>
                                                    onPatchBreach?.({
                                                        extraAmount: Number(e.target.value || 0),
                                                    })
                                                }
                                                className="h-8 text-xs bg-white"
                                                placeholder="Extra Amount (Thousands)"
                                            />
                                        )}
                                        <Input
                                            value={
                                                exceedsCeiling
                                                    ? breach?.justification || ''
                                                    : committeeCapBreach?.justification || ''
                                            }
                                            onChange={(e) =>
                                                exceedsCeiling
                                                    ? onPatchBreach?.({
                                                          justification: e.target.value,
                                                      })
                                                    : onPatchCapBreach?.({
                                                          justification: e.target.value,
                                                      })
                                            }
                                            className="h-8 text-xs bg-white md:col-span-2"
                                            placeholder="Mandatory justification"
                                        />
                                        <Input
                                            value={
                                                exceedsCeiling
                                                    ? breach?.attachmentName || ''
                                                    : committeeCapBreach?.attachmentName || ''
                                            }
                                            onChange={(e) =>
                                                exceedsCeiling
                                                    ? onPatchBreach?.({
                                                          attachmentName: e.target.value,
                                                      })
                                                    : onPatchCapBreach?.({
                                                          attachmentName: e.target.value,
                                                      })
                                            }
                                            className="h-8 text-xs bg-white"
                                            placeholder="Attachment name (mandatory)"
                                        />
                                    </div>
                                </td>
                            </tr>
                        )}
                    </tfoot>
                </table>
            </div>
        </div>
    );
}
