import { useMemo, useState } from 'react';
import {
    ArrowLeft,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Columns,
    Edit3,
    Eye,
    EyeOff,
    FileSpreadsheet,
    Filter,
    LayoutGrid,
    Palette,
    RotateCcw,
    Save,
    Table2,
    X,
    Zap,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Card, CardContent } from '@/features/budget-expenditure/components/primitives/card';
import { Label } from '@/features/budget-expenditure/components/primitives/label';
import { Checkbox } from '@/features/budget-expenditure/components/primitives/checkbox';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/features/budget-expenditure/components/primitives/popover';
import { SchemeSelector } from '@/features/budget-expenditure/components/grid/SchemeSelector';
import { TrendAnalysisPopup } from '@/features/budget-expenditure/components/grid/TrendAnalysisPopup';
import { cn } from '@/lib/utils';
import { formatCurrency, MOCK_HISTORICAL_DATA } from '@/features/budget-expenditure/data/mockData';
import { BCOSubmissionBadge } from './BCOSubmissionBadge';

// ─── FY helpers ──────────────────────────────────────────────────────────────

function getCurrentFYStart() {
    const now = new Date();
    return now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear();
}

const S = getCurrentFYStart();
const FY = {
    prev: `${S - 1}-${String(S).slice(-2)}`,
    curr: `${S}-${String(S + 1).slice(-2)}`,
    next: `${S + 1}-${String(S + 2).slice(-2)}`,
    p1: `${S + 2}-${String(S + 3).slice(-2)}`,
    p2: `${S + 3}-${String(S + 4).slice(-2)}`,
};

function fmt(n) {
    return Number(n || 0).toLocaleString('en-IN');
}

function pct(num, den) {
    if (!den || den === 0 || !num) return '—';
    const v = ((num - den) / den) * 100;
    return v.toFixed(1) + '%';
}

function effectiveVals(submission, savedEdits) {
    const e = savedEdits || {};
    return {
        re: e.re ?? submission.reviseEstimateCY ?? 0,
        be1: e.be1 ?? submission.budgetEstimateNextYear ?? 0,
        be2: e.be2 ?? submission.forwardEstimateY2 ?? 0,
        be3: e.be3 ?? submission.forwardEstimateY3 ?? 0,
        remarks: e.remarks ?? submission.remarks ?? '',
    };
}

function makeEditDraft(submission, savedEdits) {
    return effectiveVals(submission, savedEdits);
}

// ─── Static maps (kept in sync with TableBudgetGrid) ─────────────────────────

const DETAIL_HEAD_NOMENCLATURE = {
    '000': 'Wages',
    '001': 'Basic Pay',
    '002': 'Telephone',
    '003': 'Dearness Allowance',
    '004': 'Transport Allowance',
    '005': 'Electricity',
    '006': 'HRA',
    '007': 'CCA',
    '008': 'Other Allowances',
    '009': 'Medical / POL',
    '010': 'LTC',
    '011': 'Festival Advance',
    '016': 'Grain Advance',
    '018': 'Medical Advance',
    '021': 'Special Pay',
    '025': 'Contractual Payment',
    '030': 'Stationery',
};

const OBJECT_HEAD_NOMENCLATURE = {
    '11': 'Salaries (Establishment)',
    '12': 'Wages',
    '13': 'TA/DA',
    '14': 'Office Expenses',
    '16': 'Publications/Printing',
    '19': 'Professional Services',
    '20': 'Other Charges',
    '21': 'Grants-in-Aid (General)',
    '22': 'Office Consumables',
    '23': 'Machinery & Equipment',
    '24': 'Contributions',
    '26': 'Minor Works',
    '27': 'IT & Computer',
    '28': 'Investment',
    '30': 'Outsourced Services',
    '31': 'Contractual Services',
    '33': 'Subsidies',
    '36': 'Grants to Local Bodies',
    '50': 'Other Capital',
    '51': 'Motor Vehicles',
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
    { name: 'Indigo', value: 'bg-indigo-50' },
    { name: 'Emerald', value: 'bg-emerald-50' },
    { name: 'Rose', value: 'bg-rose-50' },
    { name: 'Teal', value: 'bg-teal-50' },
    { name: 'Lime', value: 'bg-lime-50' },
    { name: 'Sky', value: 'bg-sky-50' },
    { name: 'Fuchsia', value: 'bg-fuchsia-50' },
];

// Column definitions — identical to TableBudgetGrid order/widths/labels
// plus two BCO columns at the end.
const COLUMNS = [
    { key: 'srNo', label: 'Sr. No', width: 'w-12 min-w-[3rem] max-w-[3rem]', sticky: true },
    { key: 'budgetHead', label: 'Budget Head', width: 'w-64 min-w-[16rem] max-w-[16rem]', sticky: true },
    { key: 'detailCodeNomenclature', label: 'Detail Head Nomenclature', width: 'w-44 min-w-[11rem] max-w-[11rem]', sticky: true },
    // Hidden by default
    { key: 'demandNo', label: 'Demand No.', width: 'w-16' },
    { key: 'majorHead', label: 'Major Head', width: 'w-16' },
    { key: 'subMajorHead', label: 'Sub-Major', width: 'w-16' },
    { key: 'minorHead', label: 'Minor Head', width: 'w-16' },
    { key: 'segmentHead', label: 'Segment', width: 'w-16' },
    { key: 'ddoCode', label: 'DDO Code', width: 'w-24' },
    { key: 'chargedOrVoted', label: 'C/V', width: 'w-14' },
    { key: 'objectHead', label: 'Object', width: 'w-16' },
    { key: 'detailHead', label: 'Detail', width: 'w-16' },
    { key: 'objectCodeNomenclature', label: 'Object Head Nomenclature', width: 'w-44' },
    { key: 'schemeNomenclature', label: 'Scheme Name', width: 'w-40' },
    // Visible by default
    { key: 'trend', label: 'Trend', width: 'w-16 min-w-[4rem]' },
    { key: 'bePrev', label: `BE\n(${FY.prev})\n(₹'000)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'expPrev', label: `Exp.\n(${FY.prev})\n(₹'000)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'beCurr', label: `BE\n(${FY.curr})\n(₹'000)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'allotCurr', label: `Allot.\n(${FY.curr})\n(₹'000)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'expCutoff', label: `Exp. Cutoff\n(₹'000)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'proposedExp', label: `Proposed\nExp.*\n(₹'000)`, width: 'w-36 min-w-[9rem]', editable: true, numeric: true },
    { key: 'totalRE', label: `Total RE\n(₹'000)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'reOverBE', label: '% RE/BE', width: 'w-24' },
    { key: 'be1', label: `BE1\n(${FY.next})*\n(₹'000)`, width: 'w-36 min-w-[9rem]', editable: true, numeric: true },
    { key: 'be1OverBE', label: '% BE1/BE', width: 'w-24' },
    { key: 'be2', label: `BE2\n(${FY.p1})\n(₹'000)`, width: 'w-36 min-w-[9rem]', editable: true, numeric: true },
    { key: 'be3', label: `BE3\n(${FY.p2})\n(₹'000)`, width: 'w-36 min-w-[9rem]', editable: true, numeric: true },
    { key: 'remarks', label: 'DDO Remarks', width: 'w-48', editable: true },
    // BCO-specific — always visible
    { key: 'decision', label: 'Decision', width: 'w-28 min-w-[7rem]', bco: true },
    { key: 'bcoActions', label: 'BCO Actions', width: 'w-44 min-w-[11rem]', bco: true },
];

const DEFAULT_VISIBLE = new Set([
    'srNo',
    'budgetHead',
    'detailCodeNomenclature',
    'trend',
    'bePrev',
    'expPrev',
    'beCurr',
    'allotCurr',
    'expCutoff',
    'proposedExp',
    'totalRE',
    'reOverBE',
    'be1',
    'be1OverBE',
    'be2',
    'be3',
    'remarks',
    'decision',
    'bcoActions',
]);

// ─── BCO action bar (used in both views) ─────────────────────────────────────

function BCOActions({
    submission,
    decision,
    savedEdits,
    isEditing,
    onStartEdit,
    onSaveEdit,
    onCancelEdit,
    onSetDecision,
    onResetEdits,
    compact = false,
}) {
    const isAccepted = decision === 'accepted';
    const isRejected = decision === 'rejected';
    const hasEdits = savedEdits && Object.keys(savedEdits).length > 0;

    if (isEditing) {
        return (
            <div className="flex items-center gap-1 justify-end">
                <Button
                    size="sm"
                    className="h-7 gap-1 bg-amber-500 hover:bg-amber-600 text-white text-xs px-2"
                    onClick={onSaveEdit}
                >
                    <Save size={12} /> Save
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 gap-1 text-slate-600 text-xs px-2"
                    onClick={onCancelEdit}
                >
                    <X size={12} />
                </Button>
            </div>
        );
    }

    return (
        <div className={cn('flex items-center gap-0.5', compact ? 'justify-end' : '')}>
            <Button
                size="sm"
                variant="ghost"
                className="h-7 w-7 p-0 text-slate-500 hover:text-slate-900 hover:bg-slate-100"
                onClick={onStartEdit}
                title="Edit values"
            >
                <Edit3 size={13} />
            </Button>
            {hasEdits && (
                <Button
                    size="sm"
                    variant="ghost"
                    className="h-7 w-7 p-0 text-amber-500 hover:bg-amber-50"
                    onClick={onResetEdits}
                    title="Reset BCO edits"
                >
                    <RotateCcw size={13} />
                </Button>
            )}
            <Button
                size="sm"
                variant={isRejected ? 'default' : 'outline'}
                className={cn(
                    'h-7 w-7 p-0',
                    isRejected
                        ? 'bg-red-600 hover:bg-red-700 text-white border-red-600'
                        : 'border-red-200 text-red-600 hover:bg-red-50'
                )}
                onClick={() => onSetDecision(submission.id, isRejected ? 'pending' : 'rejected')}
                title={isRejected ? 'Rejected — click to undo' : 'Reject'}
            >
                <X size={13} />
            </Button>
            <Button
                size="sm"
                variant={isAccepted ? 'default' : 'outline'}
                className={cn(
                    'h-7 w-7 p-0',
                    isAccepted
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600'
                        : 'border-emerald-300 text-emerald-700 hover:bg-emerald-50'
                )}
                onClick={() => onSetDecision(submission.id, isAccepted ? 'pending' : 'accepted')}
                title={isAccepted ? 'Accepted — click to undo' : 'Accept'}
            >
                <Check size={13} />
            </Button>
        </div>
    );
}

// ─── Cell value helper (mirrors TableBudgetGrid.getCellValue) ────────────────
// Used for column filtering. Returns raw scalar values; numerics in ₹'000.

function getCellValue(col, row, rawLine, submission, savedEdits) {
    const ev = submission
        ? effectiveVals(submission, savedEdits)
        : { re: 0, be1: 0, be2: 0, be3: 0, remarks: '' };
    const history = MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === row.lineId);
    const atd = (history?.actualTillDate || 0) / 1e3;
    const cbe = (history?.currentYearBE || 0) / 1e3;
    const fy1 = (history?.fy1 || 0) / 1e3;
    const totalRE = atd + ev.re;
    switch (col) {
        case 'srNo':
            return row._srNo;
        case 'budgetHead':
            return row.budgetHead;
        case 'demandNo':
            return rawLine.demandNo || '';
        case 'majorHead':
            return rawLine.majorHead || row.majorHead || '';
        case 'subMajorHead':
            return rawLine.subMajorHead || '';
        case 'minorHead':
            return rawLine.minorHead || '';
        case 'segmentHead':
            return rawLine.segmentHead || '';
        case 'ddoCode':
            return rawLine.ddoCode || '';
        case 'chargedOrVoted':
            return rawLine.chargedOrVoted || '';
        case 'objectHead':
            return rawLine.objectHead || row.objectHead || '';
        case 'detailHead':
            return rawLine.detailHead || '';
        case 'detailCodeNomenclature':
            return DETAIL_HEAD_NOMENCLATURE[rawLine.detailHead] || rawLine.schemeNomenclature || rawLine.detailHead || row.schemeName || '';
        case 'objectCodeNomenclature':
            return OBJECT_HEAD_NOMENCLATURE[rawLine.objectHead || row.objectHead] || '';
        case 'schemeNomenclature':
            return rawLine.schemeNomenclature || row.schemeName || '';
        case 'bePrev':
            return fy1;
        case 'expPrev':
            return atd;
        case 'beCurr':
            return cbe;
        case 'allotCurr':
            return cbe;
        case 'expCutoff':
            return atd;
        case 'proposedExp':
            return ev.re;
        case 'totalRE':
            return totalRE;
        case 'be1':
            return ev.be1;
        case 'be2':
            return ev.be2;
        case 'be3':
            return ev.be3;
        case 'remarks':
            return ev.remarks;
        default:
            return '';
    }
}

// ─── Table View (matches TableBudgetGrid layout) ─────────────────────────────

function TableView({
    rows,
    rawLineById,
    submissionByLineId,
    decisionsBySubmissionId,
    editsBySubmissionId,
    editDrafts,
    onStartEdit,
    onSaveEdit,
    onCancelEdit,
    onSetDecision,
    onResetEdits,
    onGenerateForDDO,
    patchDraft,
    ddo,
}) {
    const [visibleColumns, setVisibleColumns] = useState(new Set(DEFAULT_VISIBLE));
    const [columnColors, setColumnColors] = useState({});
    const [columnFilters, setColumnFilters] = useState({});
    const [activeFilterColumn, setActiveFilterColumn] = useState(null);
    const [showColorPicker, setShowColorPicker] = useState(null);

    const displayColumns = COLUMNS.filter((c) => visibleColumns.has(c.key));

    const toggleColumn = (key) => {
        const col = COLUMNS.find((c) => c.key === key);
        if (col?.sticky || col?.bco) return; // can't hide sticky or BCO columns
        setVisibleColumns((prev) => {
            const next = new Set(prev);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    };

    const showAll = () => setVisibleColumns(new Set(COLUMNS.map((c) => c.key)));
    const showEssential = () =>
        setVisibleColumns(new Set(COLUMNS.filter((c) => c.sticky || c.editable || c.bco).map((c) => c.key)));

    // Apply column filters
    const filteredRows = useMemo(() => {
        return rows
            .map((row, idx) => ({ ...row, _srNo: idx + 1 }))
            .filter((row) => {
                const submission = submissionByLineId[row.lineId];
                const savedEdits = submission ? editsBySubmissionId[submission.id] : null;
                const rawLine = rawLineById[row.lineId] || {};
                return Object.entries(columnFilters).every(([col, fv]) => {
                    if (!fv) return true;
                    const v = getCellValue(col, row, rawLine, submission, savedEdits);
                    return String(v).toLowerCase().includes(String(fv).toLowerCase());
                });
            });
    }, [rows, columnFilters, rawLineById, submissionByLineId, editsBySubmissionId]);

    // Sticky column offsets
    const stickyLeft = { srNo: 'left-0', budgetHead: 'left-12', detailCodeNomenclature: 'left-[19rem]' };

    const renderHeaderCell = (col) => {
        const isSticky = col.sticky;
        const stickyKey = col.key;
        const hasFilter = columnFilters[col.key];
        const columnColor = columnColors[col.key] || '';

        return (
            <th
                key={col.key}
                className={cn(
                    'px-3 py-3 text-left text-[11px] font-bold text-slate-900 uppercase tracking-wider border-b border-r border-slate-300 align-top',
                    col.width,
                    isSticky && 'sticky z-30 bg-slate-100 shadow-[inset_-1px_0_0_0_#cbd5e1]',
                    isSticky && stickyLeft[stickyKey],
                    col.key === 'detailCodeNomenclature' && 'shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]',
                    col.editable && !isSticky && 'bg-[#EFF6FF]',
                    col.bco && 'bg-amber-50 text-amber-900 border-l-2 border-l-amber-200',
                    !isSticky && !col.editable && !col.bco && !columnColor && 'bg-slate-50',
                    !isSticky && columnColor && columnColor.replace('-50', '-100')
                )}
            >
                <div className="flex flex-col gap-2 w-full">
                    <div className="flex items-start gap-1 w-full min-h-[3rem]">
                        <span className="whitespace-pre-line break-words w-full leading-[1.3] text-slate-900" title={col.label}>
                            {col.label}
                        </span>
                        {!col.bco && (
                            <div className="flex items-center gap-0.5 ml-auto flex-shrink-0">
                                <button
                                    onClick={() => setActiveFilterColumn(activeFilterColumn === col.key ? null : col.key)}
                                    className={cn(
                                        'p-0.5 rounded hover:bg-slate-200 transition-colors',
                                        hasFilter && 'text-indigo-600 bg-indigo-50'
                                    )}
                                    title="Filter column"
                                >
                                    <Filter size={11} className={hasFilter ? 'text-indigo-600' : 'text-indigo-400'} />
                                </button>
                                <button
                                    onClick={() => setShowColorPicker(showColorPicker === col.key ? null : col.key)}
                                    className={cn(
                                        'p-0.5 rounded hover:bg-slate-200 transition-colors',
                                        columnColor && 'text-pink-600 bg-pink-50'
                                    )}
                                    title="Color column"
                                >
                                    <Palette size={11} className={columnColor ? 'text-pink-600' : 'text-pink-400'} />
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
                                    setColumnFilters((prev) => ({ ...prev, [col.key]: e.target.value }))
                                }
                                placeholder="Filter…"
                                className="h-6 text-xs bg-white"
                                autoFocus
                            />
                            {columnFilters[col.key] && (
                                <button
                                    onClick={() => {
                                        setColumnFilters((prev) => {
                                            const n = { ...prev };
                                            delete n[col.key];
                                            return n;
                                        });
                                        setActiveFilterColumn(null);
                                    }}
                                    className="p-0.5 rounded hover:bg-red-100 text-red-500"
                                >
                                    <X size={11} />
                                </button>
                            )}
                        </div>
                    )}

                    {showColorPicker === col.key && (
                        <div className="flex flex-wrap gap-1 p-1 bg-white rounded shadow-lg border">
                            {COLOR_OPTIONS.map((color) => (
                                <button
                                    key={color.name}
                                    onClick={() => {
                                        setColumnColors((prev) => ({ ...prev, [col.key]: color.value }));
                                        setShowColorPicker(null);
                                    }}
                                    className={cn(
                                        'w-5 h-5 rounded border-2 transition-all',
                                        color.value || 'bg-white',
                                        columnColor === color.value
                                            ? 'border-blue-500 ring-1 ring-blue-300'
                                            : 'border-slate-200 hover:border-slate-400'
                                    )}
                                    title={color.name}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </th>
        );
    };

    const renderBodyCell = (col, ctx) => {
        const {
            row,
            rowIdx,
            rawLine,
            submission,
            submissionId,
            decision,
            savedEdits,
            editDraft,
            isEditing,
            isNotSubmitted,
            history,
            ev,
            atd,
            cbe,
            fy1,
            totalRE,
            stickyBg,
            colColor,
        } = ctx;

        const numericClass = 'px-2 py-2 text-right text-xs font-mono text-slate-700 border-r border-slate-200';
        const txtClass = 'px-2 py-2 text-xs text-slate-700 border-r border-slate-200';

        // Empty cell for not-submitted rows on DDO-data columns
        const dash = <span className="text-slate-300">—</span>;

        switch (col.key) {
            case 'srNo':
                return (
                    <td
                        key={col.key}
                        className={cn(
                            'px-2 py-2 w-12 min-w-[3rem] max-w-[3rem] sticky left-0 z-10 font-bold text-blue-600 text-center shadow-[inset_-1px_0_0_0_#cbd5e1]',
                            stickyBg
                        )}
                    >
                        {rowIdx + 1}
                    </td>
                );
            case 'budgetHead':
                return (
                    <td
                        key={col.key}
                        className={cn(
                            'px-2 py-2 w-64 min-w-[16rem] max-w-[16rem] sticky left-12 z-10 shadow-[inset_-1px_0_0_0_#cbd5e1]',
                            stickyBg
                        )}
                    >
                        <code className="text-xs font-mono font-semibold text-slate-900">{row.budgetHead}</code>
                    </td>
                );
            case 'detailCodeNomenclature':
                return (
                    <td
                        key={col.key}
                        className={cn(
                            'px-2 py-2 w-44 min-w-[11rem] max-w-[11rem] sticky left-[19rem] z-10 text-xs font-medium text-slate-700 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]',
                            stickyBg
                        )}
                    >
                        <div
                            className="whitespace-normal break-words"
                            title={DETAIL_HEAD_NOMENCLATURE[rawLine.detailHead] || rawLine.schemeNomenclature || rawLine.detailHead}
                        >
                            {DETAIL_HEAD_NOMENCLATURE[rawLine.detailHead] || rawLine.schemeNomenclature || rawLine.detailHead || row.schemeName || '—'}
                        </div>
                    </td>
                );
            case 'demandNo':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.demandNo || '—'}</td>;
            case 'majorHead':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.majorHead || row.majorHead || '—'}</td>;
            case 'subMajorHead':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.subMajorHead || '—'}</td>;
            case 'minorHead':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.minorHead || '—'}</td>;
            case 'segmentHead':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.segmentHead || '—'}</td>;
            case 'ddoCode':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.ddoCode || '—'}</td>;
            case 'chargedOrVoted':
                return (
                    <td key={col.key} className={cn('px-2 py-2 text-center text-xs font-bold border-r border-slate-200', colColor, rawLine.chargedOrVoted === 'Charged' ? 'text-orange-700' : 'text-blue-700')}>
                        {rawLine.chargedOrVoted === 'Charged' ? 'C' : rawLine.chargedOrVoted === 'Voted' ? 'V' : '—'}
                    </td>
                );
            case 'objectHead':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.objectHead || row.objectHead || '—'}</td>;
            case 'detailHead':
                return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{rawLine.detailHead || '—'}</td>;
            case 'objectCodeNomenclature':
                return <td key={col.key} className={cn(txtClass, colColor)}>{OBJECT_HEAD_NOMENCLATURE[rawLine.objectHead || row.objectHead] || rawLine.objectHead || '—'}</td>;
            case 'schemeNomenclature':
                return (
                    <td key={col.key} className={cn('px-2 py-2 text-xs text-slate-700 max-w-[160px] border-r border-slate-200', colColor)} title={rawLine.schemeNomenclature || row.schemeName}>
                        <div className="whitespace-normal break-words">{rawLine.schemeNomenclature || row.schemeName || '—'}</div>
                    </td>
                );
            case 'trend':
                return (
                    <td key={col.key} className={cn('px-2 py-2 text-center border-r border-slate-200', colColor)}>
                        <div className="flex items-center justify-center">
                            <TrendAnalysisPopup budgetLine={rawLine} history={history} />
                        </div>
                    </td>
                );
            case 'bePrev':
                return <td key={col.key} className={cn(numericClass, colColor)}>{fmt(fy1)}</td>;
            case 'expPrev':
                return <td key={col.key} className={cn(numericClass, colColor)}>{fmt(atd)}</td>;
            case 'beCurr':
                return <td key={col.key} className={cn(numericClass, colColor)}>{fmt(cbe)}</td>;
            case 'allotCurr':
                return <td key={col.key} className={cn(numericClass, colColor)}>{fmt(cbe)}</td>;
            case 'expCutoff':
                return <td key={col.key} className={cn(numericClass, colColor)}>{fmt(atd)}</td>;
            case 'proposedExp':
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs font-mono text-slate-300 bg-blue-50/40 border-r border-slate-200">—</td>;
                return (
                    <td key={col.key} className={cn('px-1 py-1 border-r border-slate-200', isEditing ? 'bg-amber-50' : 'bg-blue-50/40')}>
                        {isEditing ? (
                            <Input
                                type="number"
                                value={editDraft.re}
                                onChange={(e) => patchDraft(submissionId, 're', Number(e.target.value || 0))}
                                className="h-7 text-xs font-mono border-amber-300 bg-white text-right"
                                placeholder="0"
                            />
                        ) : (
                            <div className="h-7 px-2 flex items-center justify-end text-xs font-mono font-semibold text-slate-800">
                                {fmt(ev.re)}
                            </div>
                        )}
                    </td>
                );
            case 'totalRE':
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs font-mono text-slate-300 border-r border-slate-200">—</td>;
                return <td key={col.key} className={cn('px-2 py-2 text-right text-xs font-mono font-semibold text-slate-900 border-r border-slate-200', colColor)}>{fmt(totalRE)}</td>;
            case 'reOverBE': {
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs text-slate-300 border-r border-slate-200">—</td>;
                const v = fy1 > 0 ? ((totalRE - fy1) / fy1) * 100 : null;
                return (
                    <td key={col.key} className={cn('px-2 py-2 text-right font-mono text-xs border-r border-slate-200', v !== null && v < 0 ? 'text-red-600' : 'text-slate-600')}>
                        {v !== null ? `${v.toFixed(1)}%` : '—'}
                    </td>
                );
            }
            case 'be1':
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs font-mono text-slate-300 bg-blue-50/40 border-r border-slate-200">—</td>;
                return (
                    <td key={col.key} className={cn('px-1 py-1 border-r border-slate-200', isEditing ? 'bg-amber-50' : 'bg-blue-50/40')}>
                        {isEditing ? (
                            <Input
                                type="number"
                                value={editDraft.be1}
                                onChange={(e) => patchDraft(submissionId, 'be1', Number(e.target.value || 0))}
                                className="h-7 text-xs font-mono border-amber-300 bg-white text-right"
                                placeholder="0"
                            />
                        ) : (
                            <div className="h-7 px-2 flex items-center justify-end text-xs font-mono font-bold text-slate-900">
                                {fmt(ev.be1)}
                            </div>
                        )}
                    </td>
                );
            case 'be1OverBE': {
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs text-slate-300 border-r border-slate-200">—</td>;
                const v = cbe > 0 && ev.be1 ? ((ev.be1 - cbe) / cbe) * 100 : null;
                return (
                    <td key={col.key} className={cn('px-2 py-2 text-right font-mono text-xs border-r border-slate-200', v !== null && v < 0 ? 'text-red-600' : 'text-slate-600')}>
                        {v !== null ? `${v.toFixed(1)}%` : '—'}
                    </td>
                );
            }
            case 'be2':
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs font-mono text-slate-300 bg-blue-50/40 border-r border-slate-200">—</td>;
                return (
                    <td key={col.key} className={cn('px-1 py-1 border-r border-slate-200', isEditing ? 'bg-amber-50' : 'bg-blue-50/40')}>
                        {isEditing ? (
                            <Input
                                type="number"
                                value={editDraft.be2}
                                onChange={(e) => patchDraft(submissionId, 'be2', Number(e.target.value || 0))}
                                className="h-7 text-xs font-mono border-amber-300 bg-white text-right"
                                placeholder="0"
                            />
                        ) : (
                            <div className="h-7 px-2 flex items-center justify-end text-xs font-mono text-slate-700">
                                {fmt(ev.be2)}
                            </div>
                        )}
                    </td>
                );
            case 'be3':
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-right text-xs font-mono text-slate-300 bg-blue-50/40 border-r border-slate-200">—</td>;
                return (
                    <td key={col.key} className={cn('px-1 py-1 border-r border-slate-200', isEditing ? 'bg-amber-50' : 'bg-blue-50/40')}>
                        {isEditing ? (
                            <Input
                                type="number"
                                value={editDraft.be3}
                                onChange={(e) => patchDraft(submissionId, 'be3', Number(e.target.value || 0))}
                                className="h-7 text-xs font-mono border-amber-300 bg-white text-right"
                                placeholder="0"
                            />
                        ) : (
                            <div className="h-7 px-2 flex items-center justify-end text-xs font-mono text-slate-700">
                                {fmt(ev.be3)}
                            </div>
                        )}
                    </td>
                );
            case 'remarks':
                if (isNotSubmitted) return <td key={col.key} className="px-2 py-2 text-xs text-slate-300 bg-blue-50/40 border-r border-slate-200">—</td>;
                return (
                    <td key={col.key} className={cn('px-1 py-1 border-r border-slate-200', isEditing ? 'bg-amber-50' : 'bg-blue-50/40')}>
                        {isEditing ? (
                            <Input
                                type="text"
                                value={editDraft.remarks}
                                onChange={(e) => patchDraft(submissionId, 'remarks', e.target.value)}
                                className="h-7 text-xs border-amber-300 bg-white"
                                placeholder="Remarks…"
                            />
                        ) : (
                            <div className="h-7 px-2 flex items-center text-xs text-slate-600 truncate" title={ev.remarks}>
                                {ev.remarks || <span className="text-slate-300">—</span>}
                            </div>
                        )}
                    </td>
                );
            case 'decision':
                return (
                    <td key={col.key} className="px-2 py-2 text-center border-l-2 border-l-amber-200 bg-amber-50/30 border-r border-slate-200">
                        {isNotSubmitted ? (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">
                                Not Submitted
                            </span>
                        ) : (
                            <div className="flex flex-col items-center gap-1">
                                <BCOSubmissionBadge status={decision} />
                                {submission?.submissionSource === 'system' && (
                                    <BCOSubmissionBadge status="system_generated" />
                                )}
                            </div>
                        )}
                    </td>
                );
            case 'bcoActions':
                return (
                    <td key={col.key} className="px-2 py-2 bg-amber-50/30 border-r border-slate-200">
                        {isNotSubmitted ? (
                            <Button
                                size="sm"
                                variant="outline"
                                className="h-7 gap-1 px-2 text-[11px] border-violet-300 text-violet-700 hover:bg-violet-50 w-full"
                                onClick={() =>
                                    onGenerateForDDO({
                                        ddoCode: ddo.code,
                                        ddoName: ddo.name,
                                        lineId: row.lineId,
                                    })
                                }
                            >
                                <Zap size={11} /> Generate
                            </Button>
                        ) : (
                            <BCOActions
                                submission={submission}
                                decision={decision}
                                savedEdits={savedEdits}
                                isEditing={isEditing}
                                onStartEdit={() => onStartEdit(submissionId, submission, savedEdits)}
                                onSaveEdit={() => onSaveEdit(submissionId)}
                                onCancelEdit={() => onCancelEdit(submissionId)}
                                onSetDecision={onSetDecision}
                                onResetEdits={() => onResetEdits(submissionId)}
                                compact
                            />
                        )}
                    </td>
                );
            default:
                return <td key={col.key} className={cn('px-2 py-2 text-xs text-slate-400 border-r border-slate-200', colColor)}>—</td>;
        }
    };

    const renderFooterCell = (col) => {
        const isSticky = col.sticky;
        const stickyKey = col.key;
        const columnColor = columnColors[col.key] || '';

        let content = null;
        if (col.key === 'srNo') content = <span className="text-slate-600">Σ</span>;
        else if (col.key === 'budgetHead') content = <span className="text-slate-600">{filteredRows.length} items</span>;
        else if (col.numeric) {
            let sum = 0;
            filteredRows.forEach((row) => {
                const submission = submissionByLineId[row.lineId];
                const savedEdits = submission ? editsBySubmissionId[submission.id] : null;
                const rawLine = rawLineById[row.lineId] || {};
                const v = getCellValue(col.key, row, rawLine, submission, savedEdits);
                if (typeof v === 'number') sum += v;
            });
            content = <span className="text-slate-900 font-mono">{fmt(sum)}</span>;
        }

        return (
            <td
                key={col.key}
                className={cn(
                    'px-2 py-2.5 text-xs font-bold text-slate-800 bg-slate-100 border-r border-slate-200',
                    isSticky && 'sticky z-30 shadow-[inset_-1px_0_0_0_#cbd5e1]',
                    isSticky && stickyLeft[stickyKey],
                    col.key === 'detailCodeNomenclature' && 'shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]',
                    col.numeric && 'text-right',
                    col.bco && 'bg-amber-50 border-l-2 border-l-amber-200',
                    !isSticky && columnColor && columnColor.replace('-50', '-100')
                )}
            >
                {content}
            </td>
        );
    };

    return (
        <>
            {/* Toolbar */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-3 py-2 mb-3 flex items-center gap-2">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="outline" size="sm" className="gap-1.5 h-8">
                            <Columns size={13} />
                            <span className="text-xs">Columns</span>
                            <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 py-0.5 rounded-full font-medium">
                                {visibleColumns.size}/{COLUMNS.length}
                            </span>
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-72 p-3" align="start">
                        <div className="space-y-3">
                            <div className="flex items-center justify-between">
                                <h4 className="font-semibold text-sm text-slate-900">Toggle Columns</h4>
                                <div className="flex gap-1">
                                    <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={showAll}>
                                        <Eye size={12} className="mr-1" /> All
                                    </Button>
                                    <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={showEssential}>
                                        <EyeOff size={12} className="mr-1" /> Essential
                                    </Button>
                                </div>
                            </div>
                            <div className="border-t border-slate-100 pt-2 max-h-64 overflow-y-auto space-y-1">
                                {COLUMNS.map((col) => (
                                    <label
                                        key={col.key}
                                        className={cn(
                                            'flex items-center gap-2 p-1.5 rounded cursor-pointer hover:bg-slate-50 transition-colors',
                                            col.sticky && 'bg-blue-50',
                                            col.bco && 'bg-amber-50'
                                        )}
                                    >
                                        <Checkbox
                                            checked={visibleColumns.has(col.key)}
                                            onCheckedChange={() => toggleColumn(col.key)}
                                            disabled={col.sticky || col.bco}
                                        />
                                        <span
                                            className={cn(
                                                'text-xs flex-1',
                                                col.sticky ? 'text-blue-700 font-medium' : col.bco ? 'text-amber-700 font-medium' : 'text-slate-700'
                                            )}
                                        >
                                            {col.label.split('\n')[0]}
                                        </span>
                                        {col.sticky && (
                                            <span className="text-[10px] text-blue-500 bg-blue-100 px-1.5 py-0.5 rounded">Fixed</span>
                                        )}
                                        {col.editable && !col.sticky && (
                                            <span className="text-[10px] text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded">Input</span>
                                        )}
                                        {col.bco && (
                                            <span className="text-[10px] text-amber-700 bg-amber-200 px-1.5 py-0.5 rounded">BCO</span>
                                        )}
                                    </label>
                                ))}
                            </div>
                        </div>
                    </PopoverContent>
                </Popover>

                {Object.keys(columnFilters).length > 0 && (
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 gap-1 text-xs text-indigo-600 hover:bg-indigo-50"
                        onClick={() => setColumnFilters({})}
                    >
                        <X size={12} /> Clear {Object.keys(columnFilters).length} filter(s)
                    </Button>
                )}

                <div className="flex-1" />

                <span className="text-[11px] text-slate-500">
                    {filteredRows.length} of {rows.length} lines · ₹ values in Thousands
                </span>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="overflow-auto max-h-[calc(100vh-22rem)]">
                    <table className="w-full text-xs border-collapse [&_th]:border-r [&_th]:border-slate-200 [&_td]:border-slate-200 border-x border-slate-200 bg-white">
                        <thead className="sticky top-0 z-20 shadow-sm border-b-2 border-slate-300">
                            <tr>{displayColumns.map(renderHeaderCell)}</tr>
                        </thead>
                        <tbody>
                            {filteredRows.map((row, rowIdx) => {
                                const submission = submissionByLineId[row.lineId];
                                const rawLine = rawLineById[row.lineId] || {};
                                const isNotSubmitted = !submission;
                                const submissionId = submission?.id;
                                const decision = submissionId
                                    ? decisionsBySubmissionId[submissionId] || 'pending'
                                    : null;
                                const savedEdits = submissionId ? editsBySubmissionId[submissionId] : null;
                                const editDraft = submissionId ? editDrafts[submissionId] : null;
                                const isEditing = Boolean(editDraft);

                                const history = MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === row.lineId);
                                const atd = (history?.actualTillDate || 0) / 1e3;
                                const cbe = (history?.currentYearBE || 0) / 1e3;
                                const fy1 = (history?.fy1 || 0) / 1e3;
                                const ev = submission ? effectiveVals(submission, savedEdits) : { re: 0, be1: 0, be2: 0, be3: 0, remarks: '' };
                                const totalRE = atd + (ev?.re || 0);

                                const isAccepted = decision === 'accepted';
                                const isRejected = decision === 'rejected';
                                const stickyBg = isAccepted
                                    ? 'bg-emerald-50'
                                    : isRejected
                                    ? 'bg-red-50'
                                    : rowIdx % 2 === 0
                                    ? 'bg-white'
                                    : 'bg-slate-50';
                                const rowBg = isAccepted
                                    ? 'bg-emerald-50/40'
                                    : isRejected
                                    ? 'bg-red-50/40'
                                    : rowIdx % 2 === 0
                                    ? 'bg-white'
                                    : 'bg-slate-50/50';

                                const ctx = {
                                    row,
                                    rowIdx,
                                    rawLine,
                                    submission,
                                    submissionId,
                                    decision,
                                    savedEdits,
                                    editDraft,
                                    isEditing,
                                    isNotSubmitted,
                                    history,
                                    ev,
                                    atd,
                                    cbe,
                                    fy1,
                                    totalRE,
                                    stickyBg,
                                };

                                return (
                                    <tr
                                        key={row.lineId}
                                        className={cn('border-b border-slate-100 hover:bg-blue-50/20 transition-colors', rowBg)}
                                    >
                                        {displayColumns.map((col) =>
                                            renderBodyCell(col, { ...ctx, colColor: columnColors[col.key] || '' })
                                        )}
                                    </tr>
                                );
                            })}
                        </tbody>
                        <tfoot className="bg-slate-100 sticky bottom-0 z-20 border-t-2 border-slate-300">
                            <tr>{displayColumns.map(renderFooterCell)}</tr>
                        </tfoot>
                    </table>

                    {filteredRows.length === 0 && (
                        <div className="text-center py-12 text-slate-500">
                            <p className="text-sm font-medium">No budget lines match your filters</p>
                        </div>
                    )}
                </div>
            </div>
        </>
    );
}

// ─── Card View (same per-line cards as DDO SmartBudgetGrid, read-only + BCO) ─

function CardView({
    rows,
    rawLineById,
    submissionByLineId,
    decisionsBySubmissionId,
    editsBySubmissionId,
    editDrafts,
    collapsedCards,
    onToggleCollapse,
    onStartEdit,
    onSaveEdit,
    onCancelEdit,
    onSetDecision,
    onResetEdits,
    onGenerateForDDO,
    patchDraft,
    ddo,
}) {
    return (
        <div className="space-y-3">
            {rows.map((row, index) => {
                const lineId = row.lineId;
                const submission = submissionByLineId[lineId];
                const rawLine = rawLineById[lineId] || {};
                const isCollapsed = collapsedCards.has(lineId);
                const isNotSubmitted = !submission;

                const submissionId = submission?.id;
                const decision = submissionId ? decisionsBySubmissionId[submissionId] || 'pending' : null;
                const savedEdits = submissionId ? editsBySubmissionId[submissionId] : null;
                const editDraft = submissionId ? editDrafts[submissionId] : null;
                const isEditing = Boolean(editDraft);

                const ev = submission ? effectiveVals(submission, savedEdits) : null;
                const history = MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === lineId);
                const atd = (history?.actualTillDate || 0) / 1e3;
                const cbe = (history?.currentYearBE || 0) / 1e3;
                const fy1 = (history?.fy1 || 0) / 1e3;
                const totalRE = atd + (ev?.re || 0);

                const isAccepted = decision === 'accepted';
                const isRejected = decision === 'rejected';
                const cv = rawLine.chargedOrVoted || '';

                return (
                    <Card
                        key={lineId}
                        className={cn(
                            'bg-white shadow-sm overflow-hidden border hover:shadow-md transition-shadow',
                            isAccepted && 'border-l-4 border-l-emerald-400',
                            isRejected && 'border-l-4 border-l-red-400',
                            isNotSubmitted && 'border-l-4 border-l-slate-300',
                            !isAccepted && !isRejected && !isNotSubmitted && 'border-slate-200'
                        )}
                    >
                        <CardContent className="p-0">
                            <div
                                className={cn('px-5 py-3.5 cursor-pointer hover:bg-slate-50', !isCollapsed && 'border-b border-slate-100')}
                                onClick={() => onToggleCollapse(lineId)}
                            >
                                <div className="flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-blue-600 text-white text-xs font-bold flex items-center justify-center">
                                            {index + 1}
                                        </span>
                                        <code className="text-base font-bold font-mono text-slate-900">{row.budgetHead}</code>
                                        {cv && (
                                            <span className={cn('text-[11px] font-bold px-1.5 py-0.5 rounded', cv === 'Charged' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600')}>
                                                {cv}
                                            </span>
                                        )}
                                        <span className="text-slate-300 text-xs">|</span>
                                        <span className="text-sm font-medium text-slate-700 truncate max-w-xs">{row.schemeName}</span>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        {isCollapsed && ev && <span className="text-xs font-mono text-slate-500">BE1: {fmt(ev.be1)}</span>}
                                        {isNotSubmitted ? (
                                            <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-500">Not Submitted</span>
                                        ) : (
                                            <BCOSubmissionBadge status={decision} />
                                        )}
                                        {submission?.submissionSource === 'system' && <BCOSubmissionBadge status="system_generated" />}
                                        <Button variant="ghost" size="sm" className="h-7 w-7 p-0 text-slate-400" onClick={(e) => { e.stopPropagation(); onToggleCollapse(lineId); }}>
                                            {isCollapsed ? <ChevronDown size={16} /> : <ChevronUp size={16} />}
                                        </Button>
                                    </div>
                                </div>
                            </div>

                            {!isCollapsed && (
                                <>
                                    {isNotSubmitted ? (
                                        <div className="px-5 py-10 text-center">
                                            <Zap size={26} className="text-slate-200 mx-auto mb-2" />
                                            <p className="text-slate-500 text-sm font-medium mb-1">No estimate submitted by DDO</p>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                className="mt-2 gap-1.5 border-violet-400 text-violet-700 hover:bg-violet-50"
                                                onClick={() => onGenerateForDDO({ ddoCode: ddo.code, ddoName: ddo.name, lineId })}
                                            >
                                                <Zap size={13} /> Generate System Estimate
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="px-5 py-4 space-y-3">
                                            <div className="grid grid-cols-8 gap-x-4 pb-3 border-b border-slate-100">
                                                {[
                                                    [`BE (${FY.prev})`, fmt(fy1)],
                                                    [`Exp. (${FY.prev})`, fmt(atd)],
                                                    [`BE (${FY.curr})`, fmt(cbe)],
                                                    [`Allot. (${FY.curr})`, fmt(cbe)],
                                                    ['Reappropriation', '0'],
                                                    ['Supplementary', '0'],
                                                    [`Total BE (${FY.curr})`, fmt(cbe)],
                                                    ['Exp. Cutoff', fmt(atd)],
                                                ].map(([label, val]) => (
                                                    <div key={label}>
                                                        <Label className="text-[10px] text-slate-500 uppercase tracking-wide leading-tight block mb-1">{label}</Label>
                                                        <p className="text-sm font-semibold text-slate-700 font-mono">{val}</p>
                                                    </div>
                                                ))}
                                            </div>

                                            <div className="grid grid-cols-8 gap-x-4 pb-3 border-b border-slate-100">
                                                <FieldCell label="Proposed Exp.*" editable={isEditing} value={editDraft?.re} display={fmt(ev.re)} onChange={(v) => patchDraft(submissionId, 're', v)} />
                                                <ReadCell label="Total RE" value={fmt(totalRE)} bold />
                                                <ReadCell label="% RE / BE" value={pct(totalRE, fy1)} />
                                                <FieldCell label={`BE1 (${FY.next})*`} editable={isEditing} value={editDraft?.be1} display={fmt(ev.be1)} onChange={(v) => patchDraft(submissionId, 'be1', v)} bold />
                                                <ReadCell label="% BE1 / curr BE" value={pct(ev.be1, cbe)} />
                                                <ReadCell label="% BE1 / curr RE" value={pct(ev.be1, totalRE)} />
                                                <FieldCell label={`BE2 (${FY.p1})`} editable={isEditing} value={editDraft?.be2} display={fmt(ev.be2)} onChange={(v) => patchDraft(submissionId, 'be2', v)} />
                                                <FieldCell label={`BE3 (${FY.p2})`} editable={isEditing} value={editDraft?.be3} display={fmt(ev.be3)} onChange={(v) => patchDraft(submissionId, 'be3', v)} />
                                            </div>

                                            <div>
                                                <Label className="text-[10px] text-blue-800 font-semibold uppercase tracking-wide block mb-1">DDO Remarks</Label>
                                                {isEditing ? (
                                                    <textarea
                                                        value={editDraft.remarks}
                                                        onChange={(e) => patchDraft(submissionId, 'remarks', e.target.value)}
                                                        rows={2}
                                                        className="w-full px-3 py-2 text-sm border border-amber-300 rounded bg-amber-50 resize-none focus:outline-none focus:ring-1 focus:ring-amber-300"
                                                    />
                                                ) : (
                                                    <p className="text-sm text-slate-600 px-3 py-2 bg-slate-50 rounded border border-slate-100 min-h-[34px]">
                                                        {ev.remarks || <span className="text-slate-400 italic text-xs">No remarks</span>}
                                                    </p>
                                                )}
                                            </div>

                                            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                                <div className="flex items-center gap-3 text-xs">
                                                    {submission.submissionSource === 'system' && (
                                                        <span className="flex items-center gap-1 text-violet-600"><Zap size={11} /> System-generated</span>
                                                    )}
                                                    {savedEdits && Object.keys(savedEdits).length > 0 && (
                                                        <span className="flex items-center gap-1 text-amber-600"><Edit3 size={11} /> BCO-edited</span>
                                                    )}
                                                </div>
                                                <BCOActions
                                                    submission={submission}
                                                    decision={decision}
                                                    savedEdits={savedEdits}
                                                    isEditing={isEditing}
                                                    onStartEdit={() => onStartEdit(submissionId, submission, savedEdits)}
                                                    onSaveEdit={() => onSaveEdit(submissionId)}
                                                    onCancelEdit={() => onCancelEdit(submissionId)}
                                                    onSetDecision={onSetDecision}
                                                    onResetEdits={() => onResetEdits(submissionId)}
                                                />
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}
                        </CardContent>
                    </Card>
                );
            })}
        </div>
    );
}

function ReadCell({ label, value, bold = false }) {
    return (
        <div>
            <Label className="text-[10px] text-slate-500 uppercase tracking-wide leading-tight block mb-1">{label}</Label>
            <p className={cn('text-sm font-mono', bold ? 'font-bold text-slate-900' : 'text-slate-700 font-semibold')}>{value}</p>
        </div>
    );
}

function FieldCell({ label, editable, value, display, onChange, bold = false }) {
    return (
        <div>
            <Label className="text-[10px] text-blue-800 font-semibold uppercase tracking-wide leading-tight block mb-1">{label}</Label>
            {editable ? (
                <Input
                    type="number"
                    value={value}
                    onChange={(e) => onChange(Number(e.target.value || 0))}
                    className="h-8 font-mono text-sm border-amber-300 bg-amber-50"
                />
            ) : (
                <p className={cn('text-sm font-mono', bold ? 'font-bold text-slate-900' : 'font-semibold text-slate-700')}>{display}</p>
            )}
        </div>
    );
}

// ─── Main component ───────────────────────────────────────────────────────────

export function BCODDODetailStep({
    ddo,
    rows = [],
    rawBudgetLines = [],
    schemes = [],
    selectedSchemeCode = null,
    workspaceLoadStatus = 'idle',
    workspaceError = null,
    decisionsBySubmissionId = {},
    editsBySubmissionId = {},
    onBack,
    onSchemeSelect,
    onAcceptAllForDDO,
    onSetDecision,
    onEditSubmission,
    onResetSubmissionEdits,
    onGenerateForDDO,
}) {
    const [viewMode, setViewMode] = useState('table');
    const [collapsedCards, setCollapsedCards] = useState(new Set());
    const [editDrafts, setEditDrafts] = useState({});
    const [generating, setGenerating] = useState(false);

    const submissions = ddo?.submissions || [];
    const hasSubmissions = submissions.length > 0;
    const isWorkspaceLoading = selectedSchemeCode && workspaceLoadStatus === 'loading';
    const isWorkspaceLoaded = selectedSchemeCode && workspaceLoadStatus === 'succeeded';

    const submissionByLineId = useMemo(() => {
        const map = {};
        submissions.forEach((s) => {
            map[s.budgetLineItemId] = s;
        });
        return map;
    }, [submissions]);

    const rawLineById = useMemo(() => {
        const map = {};
        rawBudgetLines.forEach((l) => {
            map[l.id] = l;
        });
        return map;
    }, [rawBudgetLines]);

    const acceptedCount = submissions.filter((s) => decisionsBySubmissionId[s.id] === 'accepted').length;
    const allAccepted = hasSubmissions && acceptedCount === submissions.length;

    const handleGenerateAll = () => {
        if (!ddo || generating || rows.length === 0) return;
        setGenerating(true);
        rows.forEach((row) => onGenerateForDDO({ ddoCode: ddo.code, ddoName: ddo.name, lineId: row.lineId }));
        setGenerating(false);
    };

    const toggleCollapse = (lineId) => {
        setCollapsedCards((prev) => {
            const next = new Set(prev);
            next.has(lineId) ? next.delete(lineId) : next.add(lineId);
            return next;
        });
    };

    const startEdit = (submissionId, submission, savedEdits) => {
        setEditDrafts((prev) => ({ ...prev, [submissionId]: makeEditDraft(submission, savedEdits) }));
    };
    const patchDraft = (submissionId, field, value) => {
        setEditDrafts((prev) => ({ ...prev, [submissionId]: { ...prev[submissionId], [field]: value } }));
    };
    const saveEdit = (submissionId) => {
        const draft = editDrafts[submissionId];
        if (draft) onEditSubmission(submissionId, draft);
        setEditDrafts((prev) => {
            const n = { ...prev };
            delete n[submissionId];
            return n;
        });
    };
    const cancelEdit = (submissionId) => {
        setEditDrafts((prev) => {
            const n = { ...prev };
            delete n[submissionId];
            return n;
        });
    };

    const sharedProps = {
        rows,
        rawLineById,
        submissionByLineId,
        decisionsBySubmissionId,
        editsBySubmissionId,
        editDrafts,
        onStartEdit: startEdit,
        onSaveEdit: saveEdit,
        onCancelEdit: cancelEdit,
        onSetDecision,
        onResetEdits: onResetSubmissionEdits,
        onGenerateForDDO,
        patchDraft,
        ddo,
    };

    return (
        <div className="space-y-3">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 text-xs">
                <Button variant="ghost" size="sm" onClick={onBack} className="gap-1.5 text-slate-600 hover:text-slate-900 h-7 px-2">
                    <ArrowLeft size={14} /> Back to DDO List
                </Button>
                <span className="text-slate-300">/</span>
                <span className="text-slate-500">Step 2 of 2 — Reviewing Estimates</span>
            </div>

            {/* DDO identity bar */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-3.5 flex items-center justify-between gap-4 flex-wrap">
                <div>
                    <h2 className="text-sm font-bold text-slate-900">{ddo?.name}</h2>
                    <div className="flex items-center gap-2 mt-0.5">
                        <span className="font-mono text-[11px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">{ddo?.code}</span>
                        <BCOSubmissionBadge status={ddo?.actualStatus} />
                        {isWorkspaceLoaded && hasSubmissions && (
                            <span className="text-[11px] text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md font-mono">
                                {acceptedCount} / {submissions.length} accepted
                            </span>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    {/* View toggle — only shown once workspace is loaded */}
                    {isWorkspaceLoaded && (
                        <div className="flex items-center gap-3">
                            <div className="flex items-center border border-slate-200 rounded-lg overflow-hidden">
                                <button
                                    onClick={() => setViewMode('table')}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors',
                                        viewMode === 'table' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                                    )}
                                >
                                    <Table2 size={13} /> Table
                                </button>
                                <button
                                    onClick={() => setViewMode('card')}
                                    className={cn(
                                        'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border-l border-slate-200',
                                        viewMode === 'card' ? 'bg-blue-600 text-white' : 'text-slate-600 hover:bg-slate-100'
                                    )}
                                >
                                    <LayoutGrid size={13} /> Card
                                </button>
                            </div>

                            {!hasSubmissions ? (
                                <Button
                                    size="sm"
                                    variant="outline"
                                    className="gap-1.5 h-8 border-violet-400 text-violet-700 hover:bg-violet-50"
                                    onClick={handleGenerateAll}
                                    disabled={generating || rows.length === 0}
                                >
                                    <Zap size={13} /> {generating ? 'Generating…' : 'Generate All'}
                                </Button>
                            ) : allAccepted ? (
                                <span className="inline-flex items-center gap-1 text-emerald-700 text-sm font-medium">
                                    <CheckCircle2 size={14} /> All Accepted
                                </span>
                            ) : (
                                <Button size="sm" className="gap-1.5 h-8 bg-emerald-600 hover:bg-emerald-700 text-white" onClick={() => onAcceptAllForDDO(ddo.code)}>
                                    <CheckCircle2 size={13} /> Accept All
                                </Button>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* ── Scheme Selector ── */}
            {schemes.length > 0 && (
                <div className="bg-white rounded-xl border border-slate-200 shadow-sm px-5 py-4">
                    <p className="text-xs font-semibold text-slate-700 mb-3 uppercase tracking-wide">
                        Select a scheme to view this DDO's submitted estimates
                    </p>
                    <SchemeSelector
                        schemes={schemes}
                        selectedScheme={selectedSchemeCode}
                        filledSchemes={new Set()}
                        onSchemeSelect={onSchemeSelect}
                    />
                </div>
            )}

            {/* ── Workspace states ── */}
            {workspaceError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
                    {workspaceError}
                </div>
            )}

            {!selectedSchemeCode && (
                <div className="bg-white rounded-xl border border-dashed border-slate-300 py-16 text-center">
                    <FileSpreadsheet size={36} className="text-slate-300 mx-auto mb-3" />
                    <p className="text-sm font-medium text-slate-500">Select a scheme above to load budget lines</p>
                    <p className="text-xs text-slate-400 mt-1">
                        You'll see all the estimates this DDO submitted, with options to accept, edit, or generate system data.
                    </p>
                </div>
            )}

            {isWorkspaceLoading && (
                <div className="bg-white rounded-xl border border-slate-200 h-48 flex items-center justify-center">
                    <div className="text-center text-slate-500">
                        <div className="h-8 w-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                        <p className="text-sm">Loading budget lines…</p>
                    </div>
                </div>
            )}

            {/* ── Table / Card content — only once loaded ── */}
            {isWorkspaceLoaded && (
                <>
                    {rows.length === 0 ? (
                        <div className="py-16 text-center text-slate-400 text-sm bg-white rounded-xl border border-slate-200">
                            No budget lines found for this scheme.
                        </div>
                    ) : viewMode === 'card' ? (
                        <CardView {...sharedProps} collapsedCards={collapsedCards} onToggleCollapse={toggleCollapse} />
                    ) : (
                        <TableView {...sharedProps} />
                    )}
                </>
            )}
        </div>
    );
}
