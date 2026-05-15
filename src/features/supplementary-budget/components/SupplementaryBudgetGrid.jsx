/**
 * SupplementaryBudgetGrid — BCO Supplementary Budget estimation screen.
 *
 * Mirrors the DDO Budget Expenditure estimation screen (SmartBudgetGrid /
 * TableBudgetGrid) in layout, styling, and interaction model so BCO users have
 * a familiar experience. Differences are limited to supplementary-specific
 * fields and the system-header row (FY, Dept, BCO Name, Supp Number).
 *
 * Supports:
 *   - Card view  (expandable per-line cards, same as SmartBudgetGrid)
 *   - Table view (sticky-column spreadsheet, same as TableBudgetGrid)
 *   - Per-column filter + colour in table view
 *   - Expand / Collapse all in card view
 *   - Search + Sr.No quick-jump
 *   - Progress bar
 *   - Save Draft + Submit to BCO Verifier + Close footer
 */

import { useCallback, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    AlertCircle,
    ArrowLeft,
    ArrowUp,
    Check,
    CheckCircle2,
    ChevronDown,
    ChevronUp,
    Clock,
    Columns,
    Eye,
    EyeOff,
    Filter,
    Layers,
    Palette,
    Paperclip,
    Plus,
    RotateCcw,
    Save,
    Search,
    Send,
    X,
} from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import { Label } from '@/features/budget-expenditure/components/primitives/label';
import { Textarea } from '@/features/budget-expenditure/components/primitives/textarea';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/features/budget-expenditure/components/primitives/select';
import { Checkbox } from '@/features/budget-expenditure/components/primitives/checkbox';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/features/budget-expenditure/components/primitives/popover';
import { cn } from '@/lib/utils';
import { MOCK_HISTORICAL_DATA } from '@/features/budget-expenditure/data/mockData';
import { HoAMappingDialog } from '@/features/budget-expenditure/components/bco-creator';

// ─── Constants ────────────────────────────────────────────────────────────────

const SUPP_NUMBERS = [
    { value: '1st', label: '1st Supplementary' },
    { value: '2nd', label: '2nd Supplementary' },
    { value: '3rd', label: '3rd Supplementary' },
];

const SAVINGS_OPTIONS = [
    { value: 'none', label: '— None —' },
    { value: '006-2054-V-11', label: '006-2054-V-11  (Salaries)' },
    { value: '006-2054-V-14', label: '006-2054-V-14  (Office Expenses)' },
    { value: '006-2058-V-20', label: '006-2058-V-20  (Other Charges)' },
    { value: '006-2070-V-26', label: '006-2070-V-26  (Minor Works)' },
];

const FUND_SOURCE_OPTIONS = [
    { value: '', label: '— Select —' },
    { value: 'state', label: 'State Share' },
    { value: 'central', label: 'Central Share (GoI)' },
    { value: 'external', label: 'External Aid' },
    { value: 'other', label: 'Other Resources' },
];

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

// Table column definitions
const COLUMNS = [
    { key: 'srNo', label: 'Sr.\nNo', width: 'w-12 min-w-[3rem] max-w-[3rem]', sticky: true },
    { key: 'budgetHead', label: 'Budget Head', width: 'w-60 min-w-[15rem] max-w-[15rem]', sticky: true },
    { key: 'detailScheme', label: 'Detail / Scheme', width: 'w-44 min-w-[11rem] max-w-[11rem]', sticky: true },
    // HOA breakdown (from selected budget head)
    { key: 'demandNo', label: 'Demand\nNo', width: 'w-20' },
    { key: 'majorHead', label: 'Major\nHead', width: 'w-20' },
    { key: 'subMajorHead', label: 'Sub Major\nHead', width: 'w-20' },
    { key: 'minorHead', label: 'Minor\nHead', width: 'w-20' },
    { key: 'segmentHead', label: 'Segment\nHead', width: 'w-20' },
    { key: 'scheme', label: 'Scheme', width: 'w-20' },
    { key: 'project', label: 'Project', width: 'w-24' },
    { key: 'chargedVoted', label: 'C/V', width: 'w-14' },
    { key: 'objectHead', label: 'Object', width: 'w-16' },
    { key: 'detailHead', label: 'Detail', width: 'w-16' },
    // Financial data (auto-populated)
    { key: 'prevSupp', label: `Prev.\nSupplementary\n(₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'beCurr', label: `BE (Curr FY)\n(₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'allotment', label: `Allotment\n(₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'actualExp', label: `Actual Exp.\n(₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'remaining', label: `Remaining\nFund (₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    { key: 'contingencyFund', label: `Contingency\nFund (₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    // Inputs — supplementary estimation
    { key: 'probableExp', label: `Probable\nExp.* (₹ 100s)`, width: 'w-36 min-w-[9rem]', editable: true, numeric: true },
    { key: 'totalReq', label: `Total\nReq.* (₹ 100s)`, width: 'w-36 min-w-[9rem]', editable: true, numeric: true },
    { key: 'addlReq', label: `Proposed\nSupplementary\n(₹ 100s)`, width: 'w-36 min-w-[9rem]', numeric: true },
    // Saving Mode columns
    { key: 'savingMode', label: 'Saving\nMode', width: 'w-20' },
    { key: 'savingFromSurrender', label: 'Saving from\nSurrender', width: 'w-44 min-w-[11rem]', editable: true },
    { key: 'savingFromReappropriation', label: 'Saving from\nRe-appropriation', width: 'w-44 min-w-[11rem]', editable: true },
    { key: 'sharingSource', label: 'Sharing\nSource', width: 'w-36 min-w-[9rem]', editable: true },
    { key: 'sharingPercentage', label: 'Sharing %', width: 'w-24 min-w-[6rem]', editable: true, numeric: true },
    { key: 'sharingAmount', label: `Sharing Amt.\n(₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    // Centre / State share
    { key: 'centreShare', label: `Centre\nShare (₹ 100s)`, width: 'w-32 min-w-[8rem]', editable: true, numeric: true },
    { key: 'stateShare', label: `State\nShare (₹ 100s)`, width: 'w-32 min-w-[8rem]', editable: true, numeric: true },
    { key: 'totalShare', label: `Total\nShare (₹ 100s)`, width: 'w-32 min-w-[8rem]', numeric: true },
    // Remarks + final
    { key: 'remarks', label: 'Justification *', width: 'w-52', editable: true },
    { key: 'attachment', label: 'Attachment', width: 'w-32 min-w-[8rem]', editable: true },
    { key: 'confirm', label: 'Confirm\nEstimation', width: 'w-36 min-w-[9rem]' },
];

const DEFAULT_VISIBLE = new Set([
    'srNo', 'budgetHead', 'detailScheme',
    'prevSupp', 'beCurr', 'allotment', 'actualExp', 'remaining', 'contingencyFund',
    'probableExp', 'totalReq', 'addlReq',
    'savingMode', 'savingFromSurrender', 'savingFromReappropriation',
    'centreShare', 'stateShare', 'totalShare',
    'remarks', 'attachment', 'confirm',
]);

// ─── Helpers ─────────────────────────────────────────────────────────────────

function getCurrentFY() {
    const now = new Date();
    const s = now.getMonth() < 3 ? now.getFullYear() - 1 : now.getFullYear();
    return `${s}-${String(s + 1).slice(-2)}`;
}

const FY_CURR = getCurrentFY();

function getHistory(lineId) {
    return MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === lineId);
}

/** Deterministic mock for Previous Supplementary amount (₹ 100s). */
function getPrevSupp(lineId) {
    const seed = String(lineId).split('').reduce((a, c) => a + c.charCodeAt(0), 0);
    return Math.round((seed % 500) * 100); // 0 – ~50,000
}

/** Deterministic mock for Contingency Fund amount (₹ 100s). */
function getContingencyFund(lineId) {
    const seed = String(lineId).split('').reduce((a, c) => a + c.charCodeAt(0) * 3, 0);
    return seed % 8 === 0 ? Math.round((seed % 200) * 50) : 0;
}

/**
 * Indian number formatting: last 3 digits, then groups of 2.
 * e.g. 93799053 → "9,37,99,053"  |  185000 → "1,85,000"
 */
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

function isLineComplete(data) {
    return (
        String(data?.probableExp ?? '').trim() !== '' &&
        String(data?.totalRequirement ?? '').trim() !== '' &&
        String(data?.remarks ?? '').trim() !== ''
    );
}

// ─── Card view — per-line card ────────────────────────────────────────────────

function LineCard({ item, index, data = {}, errors = {}, onChange, isSubmitted, collapsed, onToggleCollapse, isConfirmed = false, onConfirm }) {
    const history = getHistory(item.id);
    const beCurr = (history?.currentYearBE || item.budgetEstimate || 0) / 1e2;
    const allotment = (history?.currentYearBE || item.budgetAllotment || 0) / 1e2;
    const actualExp = (history?.actualTillDate || item.expenditure || 0) / 1e2;
    const remaining = Math.max(0, beCurr - actualExp);

    const totalReq = Number(data.totalRequirement || 0);
    const probableExp = Number(data.probableExp || 0);
    const addlReq = totalReq > 0 ? Math.max(0, totalReq - beCurr) : 0;
    const sharingAmt =
        addlReq > 0 && data.sharingPercentage
            ? (addlReq * Number(data.sharingPercentage)) / 100
            : 0;
    const centreShare = Number(data.centreShare || 0);
    const stateShare = Number(data.stateShare || 0);
    const totalShare = centreShare + stateShare;

    const complete = isLineComplete(data);
    const hasErrors = Object.keys(errors).length > 0;

    return (
        <div
            className={cn(
                'bg-white shadow-sm overflow-hidden transition-all duration-300 border hover:shadow-md',
                hasErrors && 'border-l-4 border-l-red-400 border-slate-200',
                !hasErrors && complete && 'border-slate-200',
                !hasErrors && !complete && 'border-l-4 border-l-amber-400 border-slate-200'
            )}
            style={{ borderRadius: '0.75rem' }}
        >
            {/* ── Card header ── */}
            <div
                className={cn(
                    'px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors',
                    !collapsed && 'border-b border-slate-100'
                )}
                onClick={() => onToggleCollapse(item.id)}
            >
                <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0 flex items-center gap-3">
                        <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center shadow-sm">
                            {index + 1}
                        </span>
                        <div className="flex items-center gap-3 flex-wrap">
                            <code className="text-lg font-bold font-mono text-slate-900 tracking-wide">
                                {item.budgetHead}
                            </code>
                            <span className={cn(
                                'text-xs font-bold px-2 py-0.5 rounded',
                                item.chargedOrVoted === 'Charged' ? 'bg-orange-100 text-orange-700' : 'bg-slate-100 text-slate-600'
                            )}>
                                {item.chargedOrVoted === 'Charged' ? 'Charged' : 'Voted'}
                            </span>
                            <span className="text-slate-300">|</span>
                            <h3 className="font-medium text-slate-900 text-base leading-snug truncate max-w-sm">
                                {item.schemeNomenclature || item.scheme}
                            </h3>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                        {collapsed && complete && (
                            <span className="text-xs font-mono text-slate-500">
                                Proposed Supp: {addlReq > 0 ? `₹${fmt(addlReq)}` : '—'}
                            </span>
                        )}
                        {hasErrors ? (
                            <span className="flex items-center gap-1 text-xs text-red-700 bg-red-50 border border-red-200 px-2 py-0.5 rounded-full">
                                <AlertCircle size={11} /> {Object.keys(errors).length} error{Object.keys(errors).length > 1 ? 's' : ''}
                            </span>
                        ) : isConfirmed ? (
                            <span className="flex items-center gap-1 text-xs text-emerald-700 bg-emerald-100 border border-emerald-300 px-2 py-0.5 rounded-full font-semibold">
                                <CheckCircle2 size={11} className="text-emerald-600" /> Confirmed
                            </span>
                        ) : complete ? (
                            <span className="flex items-center gap-1 text-xs text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-full">
                                <Check size={11} /> Ready to Confirm
                            </span>
                        ) : null}
                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => { e.stopPropagation(); onToggleCollapse(item.id); }}
                            className="text-slate-500"
                        >
                            {collapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                        </Button>
                    </div>
                </div>
            </div>

            {!collapsed && (
                <div className="px-5 py-4 space-y-4">
                    {/* ── HOA Details ── */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                Head of Account (HOA) Details
                            </span>
                            <div className="flex-1 h-px bg-slate-200" />
                        </div>
                        <div className="grid grid-cols-5 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200 mb-2">
                            {[
                                ['Demand No', item.demandNo],
                                ['Major Head', item.majorHead],
                                ['Sub Major Head', item.subMajorHead],
                                ['Minor Head', item.minorHead],
                                ['Segment Head', item.segmentHead],
                            ].map(([label, val]) => (
                                <div key={label} className="flex flex-col">
                                    <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">{label}</Label>
                                    <p className="text-sm font-semibold text-slate-800 font-mono mt-1">{val || '—'}</p>
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-5 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                            {[
                                ['Scheme', item.scheme?.match(/\((\d+)\)/)?.[1] || '—'],
                                ['Project', 'N/A'],
                                ['Charged / Voted', item.chargedOrVoted === 'Charged' ? 'Charged (C)' : 'Voted (V)'],
                                ['Object Head', item.objectHead],
                                ['Detail Head', item.detailHead],
                            ].map(([label, val]) => (
                                <div key={label} className="flex flex-col">
                                    <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">{label}</Label>
                                    <p className="text-sm font-semibold text-slate-800 font-mono mt-1">{val || '—'}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Current Year Financial Data ── */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                                Current Year Financial Data (₹ in Hundreds (100s))
                            </span>
                            <div className="flex-1 h-px bg-slate-200" />
                        </div>
                        <div className="grid grid-cols-6 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                            {[
                                ['Prev. Supplementary', '0'],
                                ['Budget Estimate (CY)', fmt(beCurr)],
                                ['Allotment', fmt(allotment)],
                                ['Actual Exp. (Till Date)', fmt(actualExp)],
                                ['Remaining Fund', fmt(remaining)],
                                ['Contingency Fund', '0'],
                            ].map(([label, val]) => (
                                <div key={label} className="flex flex-col">
                                    <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">{label}</Label>
                                    <p className="text-sm font-semibold text-slate-800 font-mono mt-1">{val}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* ── Supplementary Estimation ── */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">
                                Supplementary Estimation (₹ in Hundreds (100s))
                            </span>
                            <div className="flex-1 h-px bg-blue-200" />
                        </div>
                        <div className="grid grid-cols-3 gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-200">
                            {/* Probable Exp */}
                            <div className="flex flex-col">
                                <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">
                                    Proposal / Probable Exp. *
                                </Label>
                                <Input
                                    type="number"
                                    value={data.probableExp || ''}
                                    onChange={(e) => onChange('probableExp', e.target.value)}
                                    placeholder="0"
                                    disabled={isSubmitted}
                                    className={cn(
                                        'h-8 font-mono text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-white mt-1',
                                        errors.probableExp && 'border-red-400 bg-red-50'
                                    )}
                                />
                                {errors.probableExp && (
                                    <p className="text-[10px] text-red-600 mt-0.5 flex items-center gap-1">
                                        <AlertCircle size={10} /> {errors.probableExp}
                                    </p>
                                )}
                            </div>
                            {/* Total Req */}
                            <div className="flex flex-col">
                                <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">
                                    Total Requirement *
                                </Label>
                                <Input
                                    type="number"
                                    value={data.totalRequirement || ''}
                                    onChange={(e) => onChange('totalRequirement', e.target.value)}
                                    placeholder="0"
                                    disabled={isSubmitted}
                                    className={cn(
                                        'h-8 font-mono text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-white mt-1',
                                        errors.totalRequirement && 'border-red-400 bg-red-50'
                                    )}
                                />
                                {errors.totalRequirement && (
                                    <p className="text-[10px] text-red-600 mt-0.5 flex items-center gap-1">
                                        <AlertCircle size={10} /> {errors.totalRequirement}
                                    </p>
                                )}
                            </div>
                            {/* Proposed Supplementary */}
                            <div className="flex flex-col">
                                <Label className="text-xs text-amber-800 uppercase tracking-wide leading-tight font-bold">
                                    Proposed Supplementary
                                </Label>
                                <p className={cn(
                                    'text-sm font-bold font-mono h-8 flex items-center mt-1',
                                    addlReq > 0 ? 'text-amber-700' : 'text-slate-500'
                                )}>
                                    {addlReq > 0 ? fmt(addlReq) : '—'}
                                </p>
                                <p className="text-[10px] text-slate-400">= Total Req − Budget Est</p>
                            </div>
                        </div>
                    </div>

                    {/* ── Saving Mode ── */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 bg-violet-100 px-2 py-0.5 rounded">
                                Saving Mode
                            </span>
                            <div className="flex-1 h-px bg-violet-200" />
                        </div>
                        <div className="p-3 bg-violet-50/50 rounded-lg border border-violet-200">
                            <label className="flex items-center gap-2.5 cursor-pointer mb-3">
                                <input
                                    type="checkbox"
                                    checked={!!data.savingMode}
                                    onChange={(e) => onChange('savingMode', e.target.checked)}
                                    disabled={isSubmitted}
                                    className="w-4 h-4 rounded border-slate-300 text-blue-600"
                                />
                                <span className="text-sm text-slate-700 font-medium">Enable Saving Mode</span>
                                <span className="text-[11px] text-slate-400">(system identifies savings to offset additional requirement)</span>
                            </label>
                            {data.savingMode && (
                                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-violet-100">
                                    {[
                                        ['savingFromSurrender', 'Saving from Surrender', SAVINGS_OPTIONS],
                                        ['savingFromReappropriation', 'Saving from Re-appropriation', SAVINGS_OPTIONS],
                                    ].map(([field, label, opts]) => (
                                        <div key={field}>
                                            <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">{label}</Label>
                                            <Select value={data[field] || 'none'} onValueChange={(v) => onChange(field, v)} disabled={isSubmitted}>
                                                <SelectTrigger className="h-8 text-sm mt-1">
                                                    <SelectValue />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    {opts.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                                                </SelectContent>
                                            </Select>
                                        </div>
                                    ))}
                                    <div>
                                        <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">Sharing Source of Fund</Label>
                                        <Select value={data.sharingSource || ''} onValueChange={(v) => onChange('sharingSource', v)} disabled={isSubmitted}>
                                            <SelectTrigger className="h-8 text-sm mt-1"><SelectValue placeholder="Select…" /></SelectTrigger>
                                            <SelectContent>
                                                {FUND_SOURCE_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div>
                                        <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">Sharing Percentage (%)</Label>
                                        <Input
                                            type="number"
                                            value={data.sharingPercentage || ''}
                                            onChange={(e) => onChange('sharingPercentage', e.target.value)}
                                            placeholder="0.00"
                                            disabled={isSubmitted}
                                            className="h-8 font-mono text-sm border-violet-300 bg-white mt-1"
                                        />
                                    </div>
                                    <div>
                                        <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">Sharing Amount</Label>
                                        <p className="text-sm font-semibold font-mono h-8 flex items-center mt-1 text-slate-700">
                                            {sharingAmt > 0 ? fmt(sharingAmt) : '—'}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* ── Centre / State Share ── */}
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded">
                                Centre / State Share (₹ in Hundreds (100s))
                            </span>
                            <div className="flex-1 h-px bg-emerald-200" />
                        </div>
                        <div className="grid grid-cols-3 gap-3 p-3 bg-emerald-50/50 rounded-lg border border-emerald-200">
                            <div className="flex flex-col">
                                <Label className="text-xs text-emerald-900 font-semibold uppercase tracking-wide leading-tight">Centre Share (GoI)</Label>
                                <Input
                                    type="number"
                                    value={data.centreShare || ''}
                                    onChange={(e) => onChange('centreShare', e.target.value)}
                                    placeholder="0"
                                    disabled={isSubmitted}
                                    className="h-8 font-mono text-sm border-emerald-300 focus:border-emerald-500 bg-white mt-1"
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label className="text-xs text-emerald-900 font-semibold uppercase tracking-wide leading-tight">State Share</Label>
                                <Input
                                    type="number"
                                    value={data.stateShare || ''}
                                    onChange={(e) => onChange('stateShare', e.target.value)}
                                    placeholder="0"
                                    disabled={isSubmitted}
                                    className="h-8 font-mono text-sm border-emerald-300 focus:border-emerald-500 bg-white mt-1"
                                />
                            </div>
                            <div className="flex flex-col">
                                <Label className="text-xs text-emerald-700 uppercase tracking-wide leading-tight font-medium">Total (Centre + State)</Label>
                                <p className={cn(
                                    'text-sm font-bold font-mono h-8 flex items-center mt-1',
                                    totalShare > 0 ? 'text-emerald-700' : 'text-slate-500'
                                )}>
                                    {totalShare > 0 ? fmt(totalShare) : '—'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* ── Justification + Attachment ── */}
                    <div className="pt-1 space-y-3">
                        <div>
                            <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide">
                                Justification <span className="text-red-500">*</span>
                            </Label>
                            <Textarea
                                value={data.remarks || ''}
                                onChange={(e) => onChange('remarks', e.target.value)}
                                onInput={(e) => {
                                    const t = e.target;
                                    t.style.height = 'auto';
                                    t.style.height = `${Math.max(48, t.scrollHeight)}px`;
                                }}
                                placeholder="Provide detailed justification for the supplementary budget demand…"
                                disabled={isSubmitted}
                                maxLength={500}
                                className={cn(
                                    'w-full min-h-[48px] px-3 py-2 text-sm border rounded resize-none placeholder:text-slate-400 mt-1 transition-all duration-200 focus:outline-none focus:ring-1',
                                    errors.remarks
                                        ? 'border-red-400 bg-red-50 focus:ring-red-200'
                                        : 'border-amber-200 focus:border-amber-400 focus:ring-amber-100 bg-amber-50/30'
                                )}
                                rows={2}
                            />
                            <div className="flex items-center justify-between mt-0.5">
                                {errors.remarks ? (
                                    <p className="text-[10px] text-red-600 flex items-center gap-1"><AlertCircle size={10} /> {errors.remarks}</p>
                                ) : <span />}
                                <p className="text-[10px] text-slate-400">{(data.remarks || '').length}/500</p>
                            </div>
                        </div>

                        {/* Attachment */}
                        <div>
                            <Label className="text-xs text-slate-600 font-semibold uppercase tracking-wide">
                                Supporting Attachment
                            </Label>
                            <div className="mt-1">
                                {data.attachmentName ? (
                                    <div className="flex items-center gap-2 px-3 py-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                                        <Paperclip size={13} className="text-emerald-600 flex-shrink-0" />
                                        <span className="text-xs text-emerald-800 font-medium flex-1 truncate">{data.attachmentName}</span>
                                        {!isSubmitted && (
                                            <button onClick={() => onChange('attachmentName', '')} className="text-slate-400 hover:text-red-500 flex-shrink-0">
                                                <X size={13} />
                                            </button>
                                        )}
                                    </div>
                                ) : (
                                    <label className={cn(
                                        'flex items-center gap-2 px-4 py-2.5 border border-dashed rounded-lg cursor-pointer transition-all w-full',
                                        isSubmitted
                                            ? 'border-slate-200 text-slate-400 cursor-not-allowed bg-slate-50'
                                            : 'border-slate-300 text-slate-600 hover:border-blue-400 hover:bg-blue-50 hover:text-blue-600'
                                    )}>
                                        <Paperclip size={14} />
                                        <span className="text-sm font-medium">Upload supporting document</span>
                                        <span className="text-xs text-slate-400 ml-auto">PDF, DOC, XLS, JPG</span>
                                        <input
                                            type="file"
                                            className="hidden"
                                            disabled={isSubmitted}
                                            accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                            onChange={(e) => {
                                                if (e.target.files?.[0]) onChange('attachmentName', e.target.files[0].name);
                                            }}
                                        />
                                    </label>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* ── Confirm Estimation ── */}
                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <p className="text-xs text-slate-500">
                            {!complete
                                ? 'Fill all required fields (*) before confirming.'
                                : isConfirmed
                                ? 'Estimation confirmed. Click again to revise.'
                                : 'Mark this line estimation as complete.'}
                        </p>
                        <Button
                            size="sm"
                            disabled={(!complete || hasErrors) && !isConfirmed || isSubmitted}
                            onClick={(e) => { e.stopPropagation(); onConfirm && onConfirm(item.id); }}
                            className={cn(
                                'gap-1.5 h-9 min-w-[11rem] transition-all',
                                isConfirmed
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                            )}
                        >
                            {isConfirmed ? (
                                <><CheckCircle2 size={14} /> Estimation Confirmed</>
                            ) : (
                                <><Check size={14} /> Confirm Estimation</>
                            )}
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

// ─── Table view ───────────────────────────────────────────────────────────────

function TableView({ items, formData, errors, onChange, isSubmitted, confirmedLines, onToggleConfirm, visibleColumns, columnColors, columnFilters, activeFilterColumn, showColorPicker, setActiveFilterColumn, setShowColorPicker, setColumnColors, setColumnFilters }) {
    const displayCols = COLUMNS.filter((c) => visibleColumns.has(c.key));

    const stickyLeft = { srNo: 'left-0', budgetHead: 'left-12', detailScheme: 'left-[15.5rem]' };

    const renderHeader = (col) => {
        const isSticky = col.sticky;
        const hasFilter = columnFilters[col.key];
        const colColor = columnColors[col.key] || '';
        return (
            <th
                key={col.key}
                className={cn(
                    'px-3 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-r border-slate-300 align-top',
                    col.width,
                    isSticky && 'sticky z-30 bg-slate-100 shadow-[inset_-1px_0_0_0_#cbd5e1]',
                    isSticky && stickyLeft[col.key],
                    col.key === 'detailScheme' && 'shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]',
                    col.editable && !isSticky && 'bg-[#EFF6FF]',
                    !isSticky && !col.editable && !colColor && 'bg-slate-50',
                    !isSticky && colColor && colColor.replace('-50', '-100')
                )}
            >
                <div className="flex flex-col gap-2 w-full">
                    <div className="flex items-start gap-1 w-full min-h-[3rem]">
                        <span className="whitespace-pre-line break-words w-full leading-[1.35]">{col.label}</span>
                        {!isSticky && (
                            <div className="flex items-center gap-0.5 ml-auto flex-shrink-0">
                                <button
                                    onClick={() => setActiveFilterColumn(activeFilterColumn === col.key ? null : col.key)}
                                    className={cn('p-0.5 rounded hover:bg-slate-200 transition-colors', hasFilter && 'text-indigo-600 bg-indigo-50')}
                                >
                                    <Filter size={11} className={hasFilter ? 'text-indigo-600' : 'text-indigo-400'} />
                                </button>
                                <button
                                    onClick={() => setShowColorPicker(showColorPicker === col.key ? null : col.key)}
                                    className={cn('p-0.5 rounded hover:bg-slate-200 transition-colors', colColor && 'text-pink-600 bg-pink-50')}
                                >
                                    <Palette size={11} className={colColor ? 'text-pink-600' : 'text-pink-400'} />
                                </button>
                            </div>
                        )}
                    </div>
                    {activeFilterColumn === col.key && (
                        <div className="flex items-center gap-1">
                            <Input
                                type="text"
                                value={columnFilters[col.key] || ''}
                                onChange={(e) => setColumnFilters((p) => ({ ...p, [col.key]: e.target.value }))}
                                placeholder="Filter…"
                                className="h-6 text-xs bg-white"
                                autoFocus
                            />
                            {columnFilters[col.key] && (
                                <button
                                    onClick={() => { setColumnFilters((p) => { const n = { ...p }; delete n[col.key]; return n; }); setActiveFilterColumn(null); }}
                                    className="p-0.5 rounded hover:bg-red-100 text-red-500"
                                >
                                    <X size={11} />
                                </button>
                            )}
                        </div>
                    )}
                    {showColorPicker === col.key && (
                        <div className="flex flex-wrap gap-1 p-1 bg-white rounded shadow-lg border">
                            {COLOR_OPTIONS.map((c) => (
                                <button
                                    key={c.name}
                                    onClick={() => { setColumnColors((p) => ({ ...p, [col.key]: c.value })); setShowColorPicker(null); }}
                                    className={cn('w-5 h-5 rounded border-2', c.value || 'bg-white', colColor === c.value ? 'border-blue-500 ring-1 ring-blue-300' : 'border-slate-200 hover:border-slate-400')}
                                    title={c.name}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </th>
        );
    };

    const renderCell = (col, item, rowIdx) => {
        const data = formData[item.id] || {};
        const errs = errors[item.id] || {};
        const history = getHistory(item.id);
        const beCurr = (history?.currentYearBE || item.budgetEstimate || 0) / 1e2;
        const allotment = (history?.currentYearBE || item.budgetAllotment || 0) / 1e2;
        const actualExp = (history?.actualTillDate || item.expenditure || 0) / 1e2;
        const remaining = Math.max(0, beCurr - actualExp);
        const totalReq = Number(data.totalRequirement || 0);
        const addlReq = totalReq > 0 ? Math.max(0, totalReq - beCurr) : 0;
        const totalShare = Number(data.centreShare || 0) + Number(data.stateShare || 0);
        const colColor = columnColors[col.key] || '';
        const stickyBg = rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50';
        const numClass = cn('px-2 py-2 text-right text-sm font-mono text-slate-700 border-r border-slate-200', colColor);
        const complete = isLineComplete(data);

        switch (col.key) {
            case 'srNo':
                return <td key={col.key} className={cn('px-2 py-2 w-12 sticky left-0 z-10 font-bold text-blue-600 text-center shadow-[inset_-1px_0_0_0_#cbd5e1]', stickyBg)}>{rowIdx + 1}</td>;
            case 'budgetHead':
                return <td key={col.key} className={cn('px-2 py-2 w-60 sticky left-12 z-10 shadow-[inset_-1px_0_0_0_#cbd5e1]', stickyBg)}><code className="text-xs font-mono font-semibold text-slate-900">{item.budgetHead}</code></td>;
            case 'detailScheme':
                return <td key={col.key} className={cn('px-2 py-2 w-44 sticky left-[15.5rem] z-10 text-xs font-medium text-slate-700 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]', stickyBg)}><div className="whitespace-normal break-words">{item.schemeNomenclature || item.scheme}</div></td>;
            case 'demandNo': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.demandNo}</td>;
            case 'majorHead': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.majorHead}</td>;
            case 'subMajorHead': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.subMajorHead}</td>;
            case 'minorHead': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.minorHead}</td>;
            case 'segmentHead': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.segmentHead}</td>;
            case 'scheme': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.scheme?.match(/\((\d+)\)/)?.[1] || '—'}</td>;
            case 'project': return <td key={col.key} className={cn('px-2 py-2 text-center text-xs text-slate-500 italic border-r border-slate-200', colColor)}>N/A</td>;
            case 'chargedVoted': return <td key={col.key} className={cn('px-2 py-2 text-center text-xs font-bold border-r border-slate-200', colColor, item.chargedOrVoted === 'Charged' ? 'text-orange-700' : 'text-blue-700')}>{item.chargedOrVoted === 'Charged' ? 'C' : 'V'}</td>;
            case 'objectHead': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.objectHead}</td>;
            case 'detailHead': return <td key={col.key} className={cn('px-2 py-2 text-center font-mono text-xs text-slate-700 border-r border-slate-200', colColor)}>{item.detailHead}</td>;
            case 'prevSupp': {
                const v = getPrevSupp(item.id);
                return <td key={col.key} className={cn(numClass, v > 0 ? 'text-violet-700' : 'text-slate-400')}>{v > 0 ? fmt(v) : '—'}</td>;
            }
            case 'beCurr': return <td key={col.key} className={numClass}>{fmt(beCurr)}</td>;
            case 'allotment': return <td key={col.key} className={numClass}>{fmt(allotment)}</td>;
            case 'actualExp': return <td key={col.key} className={numClass}>{fmt(actualExp)}</td>;
            case 'remaining': return <td key={col.key} className={cn(numClass, remaining < beCurr * 0.1 && 'text-red-600')}>{fmt(remaining)}</td>;
            case 'contingencyFund': {
                const v = getContingencyFund(item.id);
                return <td key={col.key} className={cn(numClass, v > 0 ? 'text-amber-700' : 'text-slate-400')}>{v > 0 ? fmt(v) : '—'}</td>;
            }
            case 'probableExp':
                return <td key={col.key} className="px-1 py-1 bg-blue-50/50 relative border-r border-slate-200">
                    <Input type="number" value={data.probableExp || ''} onChange={(e) => onChange(item.id, 'probableExp', e.target.value)} disabled={isSubmitted} className={cn('h-8 text-sm font-mono border-blue-200 focus:border-blue-400 bg-white text-right', errs.probableExp && 'border-red-400 bg-red-50')} placeholder="0" />
                </td>;
            case 'totalReq':
                return <td key={col.key} className="px-1 py-1 bg-blue-50/50 relative border-r border-slate-200">
                    <Input type="number" value={data.totalRequirement || ''} onChange={(e) => onChange(item.id, 'totalRequirement', e.target.value)} disabled={isSubmitted} className={cn('h-8 text-sm font-mono border-blue-200 focus:border-blue-400 bg-white text-right', errs.totalRequirement && 'border-red-400 bg-red-50')} placeholder="0" />
                </td>;
            case 'addlReq':
                return <td key={col.key} className={cn('px-2 py-2 text-right font-mono text-sm font-semibold border-r border-slate-200', addlReq > 0 ? 'text-amber-700 bg-amber-50/40' : 'text-slate-400')}>{addlReq > 0 ? fmt(addlReq) : '—'}</td>;
            case 'savingMode':
                return (
                    <td key={col.key} className="px-2 py-2 text-center border-r border-slate-200 bg-violet-50/30">
                        <label className="inline-flex items-center justify-center cursor-pointer">
                            <input
                                type="checkbox"
                                checked={!!data.savingMode}
                                onChange={(e) => onChange(item.id, 'savingMode', e.target.checked)}
                                disabled={isSubmitted}
                                className="w-4 h-4 rounded border-slate-300 text-violet-600 focus:ring-violet-300"
                            />
                        </label>
                    </td>
                );
            case 'savingFromSurrender':
                return (
                    <td key={col.key} className="px-1 py-1 bg-violet-50/30 border-r border-slate-200">
                        <Select value={data.savingFromSurrender || 'none'} onValueChange={(v) => onChange(item.id, 'savingFromSurrender', v)} disabled={isSubmitted || !data.savingMode}>
                            <SelectTrigger className="h-8 text-xs bg-white"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {SAVINGS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </td>
                );
            case 'savingFromReappropriation':
                return (
                    <td key={col.key} className="px-1 py-1 bg-violet-50/30 border-r border-slate-200">
                        <Select value={data.savingFromReappropriation || 'none'} onValueChange={(v) => onChange(item.id, 'savingFromReappropriation', v)} disabled={isSubmitted || !data.savingMode}>
                            <SelectTrigger className="h-8 text-xs bg-white"><SelectValue /></SelectTrigger>
                            <SelectContent>
                                {SAVINGS_OPTIONS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </td>
                );
            case 'sharingSource':
                return (
                    <td key={col.key} className="px-1 py-1 bg-violet-50/30 border-r border-slate-200">
                        <Select value={data.sharingSource || ''} onValueChange={(v) => onChange(item.id, 'sharingSource', v)} disabled={isSubmitted || !data.savingMode}>
                            <SelectTrigger className="h-8 text-xs bg-white"><SelectValue placeholder="Select…" /></SelectTrigger>
                            <SelectContent>
                                {FUND_SOURCE_OPTIONS.map((o) => <SelectItem key={o.value || '__n'} value={o.value || '__n'}>{o.label}</SelectItem>)}
                            </SelectContent>
                        </Select>
                    </td>
                );
            case 'sharingPercentage':
                return (
                    <td key={col.key} className="px-1 py-1 bg-violet-50/30 border-r border-slate-200">
                        <Input
                            type="number"
                            value={data.sharingPercentage || ''}
                            onChange={(e) => onChange(item.id, 'sharingPercentage', e.target.value)}
                            disabled={isSubmitted || !data.savingMode}
                            className="h-8 text-sm font-mono border-violet-200 focus:border-violet-400 bg-white text-right"
                            placeholder="0"
                        />
                    </td>
                );
            case 'sharingAmount': {
                const sharingAmt = addlReq > 0 && data.sharingPercentage ? (addlReq * Number(data.sharingPercentage)) / 100 : 0;
                return <td key={col.key} className={cn('px-2 py-2 text-right font-mono text-sm border-r border-slate-200 bg-violet-50/30', sharingAmt > 0 ? 'text-violet-700 font-semibold' : 'text-slate-400')}>{sharingAmt > 0 ? fmt(sharingAmt) : '—'}</td>;
            }
            case 'centreShare':
                return <td key={col.key} className="px-1 py-1 bg-emerald-50/40 border-r border-slate-200">
                    <Input type="number" value={data.centreShare || ''} onChange={(e) => onChange(item.id, 'centreShare', e.target.value)} disabled={isSubmitted} className="h-8 text-sm font-mono border-emerald-200 focus:border-emerald-400 bg-white text-right" placeholder="0" />
                </td>;
            case 'stateShare':
                return <td key={col.key} className="px-1 py-1 bg-emerald-50/40 border-r border-slate-200">
                    <Input type="number" value={data.stateShare || ''} onChange={(e) => onChange(item.id, 'stateShare', e.target.value)} disabled={isSubmitted} className="h-8 text-sm font-mono border-emerald-200 focus:border-emerald-400 bg-white text-right" placeholder="0" />
                </td>;
            case 'totalShare':
                return <td key={col.key} className={cn('px-2 py-2 text-right font-mono text-sm font-semibold border-r border-slate-200', totalShare > 0 ? 'text-emerald-700' : 'text-slate-400')}>{totalShare > 0 ? fmt(totalShare) : '—'}</td>;
            case 'remarks':
                return (
                    <td key={col.key} className="px-1 py-1 bg-amber-50/40 border-r border-slate-200">
                        <Input
                            type="text"
                            value={data.remarks || ''}
                            onChange={(e) => onChange(item.id, 'remarks', e.target.value)}
                            disabled={isSubmitted}
                            className={cn('h-8 text-sm border-amber-200 focus:border-amber-400 bg-white placeholder:text-slate-400', errs.remarks && 'border-red-400 bg-red-50')}
                            placeholder="Enter justification…"
                        />
                        {errs.remarks && <p className="text-[9px] text-red-500 px-1 mt-0.5">Required</p>}
                    </td>
                );
            case 'attachment': {
                const fileName = data.attachmentName || '';
                return (
                    <td key={col.key} className="px-2 py-1 text-center border-r border-slate-200">
                        {fileName ? (
                            <div className="flex items-center gap-1 justify-center">
                                <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded truncate max-w-[90px]" title={fileName}>
                                    {fileName}
                                </span>
                                {!isSubmitted && (
                                    <button
                                        onClick={() => onChange(item.id, 'attachmentName', '')}
                                        className="text-slate-400 hover:text-red-500 flex-shrink-0"
                                    >
                                        <X size={11} />
                                    </button>
                                )}
                            </div>
                        ) : (
                            <label className={cn('inline-flex items-center gap-1 text-[11px] font-medium px-2 py-1 rounded border cursor-pointer transition-colors', isSubmitted ? 'opacity-40 cursor-not-allowed border-slate-200 text-slate-400' : 'border-slate-300 text-slate-600 hover:bg-slate-50 hover:border-slate-400')}>
                                <Paperclip size={11} />
                                Attach
                                <input
                                    type="file"
                                    className="hidden"
                                    disabled={isSubmitted}
                                    accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
                                    onChange={(e) => {
                                        if (e.target.files?.[0]) onChange(item.id, 'attachmentName', e.target.files[0].name);
                                    }}
                                />
                            </label>
                        )}
                    </td>
                );
            }
            case 'confirm': {
                const isConfirmed = confirmedLines?.has(item.id);
                const canConfirm = complete && !Object.keys(errs).length;
                return (
                    <td key={col.key} className="px-2 py-1 text-center border-r border-slate-200">
                        <button
                            onClick={() => canConfirm && !isSubmitted && onToggleConfirm?.(item.id)}
                            disabled={!canConfirm && !isConfirmed || isSubmitted}
                            className={cn(
                                'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 border',
                                isConfirmed
                                    ? 'bg-emerald-600 text-white border-emerald-600 hover:bg-emerald-700 shadow-sm'
                                    : canConfirm
                                    ? 'bg-blue-600 text-white border-blue-600 hover:bg-blue-700 shadow-sm'
                                    : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                            )}
                        >
                            {isConfirmed
                                ? <><CheckCircle2 size={12} /> Confirmed</>
                                : Object.keys(errs).length
                                ? <><AlertCircle size={12} /> Has Errors</>
                                : canConfirm
                                ? <><Check size={12} /> Confirm</>
                                : <><Clock size={12} /> Pending</>}
                        </button>
                    </td>
                );
            }
            default: return <td key={col.key} className="px-2 py-2 border-r border-slate-200" />;
        }
    };

    const renderFooter = (col) => {
        const isSticky = col.sticky;
        let content = null;
        if (col.key === 'srNo') content = <span className="text-slate-600">Σ</span>;
        else if (col.key === 'budgetHead') content = <span className="text-slate-600">{items.length} lines</span>;
        else if (col.numeric) {
            let sum = 0;
            items.forEach((item) => {
                const data = formData[item.id] || {};
                const history = getHistory(item.id);
                const beCurr = (history?.currentYearBE || item.budgetEstimate || 0) / 1e2;
                const allotment = (history?.currentYearBE || 0) / 1e2;
                const actualExp = (history?.actualTillDate || 0) / 1e2;
                const remaining = Math.max(0, beCurr - actualExp);
                const totalReq = Number(data.totalRequirement || 0);
                const addlReq = totalReq > 0 ? Math.max(0, totalReq - beCurr) : 0;
                const totalShare = Number(data.centreShare || 0) + Number(data.stateShare || 0);
                const prevSupp = getPrevSupp(item.id);
                const contingencyFund = getContingencyFund(item.id);
                const sharingAmount = addlReq > 0 && data.sharingPercentage
                    ? (addlReq * Number(data.sharingPercentage)) / 100
                    : 0;
                const vals = {
                    prevSupp, contingencyFund,
                    beCurr, allotment, actualExp, remaining,
                    probableExp: Number(data.probableExp || 0),
                    totalReq, addlReq,
                    sharingAmount,
                    centreShare: Number(data.centreShare || 0),
                    stateShare: Number(data.stateShare || 0),
                    totalShare,
                };
                if (vals[col.key] !== undefined) sum += vals[col.key];
            });
            content = <span className="font-mono">{fmt(sum)}</span>;
        }
        return (
            <td
                key={col.key}
                className={cn(
                    'px-2 py-3 text-xs font-bold text-slate-800 bg-slate-100 border-r border-slate-200',
                    isSticky && 'sticky z-30 shadow-[inset_-1px_0_0_0_#cbd5e1]',
                    isSticky && stickyLeft[col.key],
                    col.key === 'detailScheme' && 'shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]',
                    col.numeric && 'text-right'
                )}
            >
                {content}
            </td>
        );
    };

    return (
        <div className="bg-white rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col overflow-hidden flex-1">
            <div className="flex-1 overflow-auto">
                <table className="w-full text-sm border-collapse [&_th]:border-r [&_td]:border-r [&_th]:border-slate-200 [&_td]:border-slate-200 border-x border-slate-200 bg-white">
                    <thead className="sticky top-0 z-20 shadow-sm border-b-2 border-slate-300">
                        <tr>{displayCols.map(renderHeader)}</tr>
                    </thead>
                    <tbody>
                        {items.map((item, rowIdx) => (
                            <tr key={item.id} className={cn('border-b border-slate-100 hover:bg-slate-50 transition-colors', rowIdx % 2 === 0 ? 'bg-white' : 'bg-slate-50/50')}>
                                {displayCols.map((col) => renderCell(col, item, rowIdx))}
                            </tr>
                        ))}
                    </tbody>
                    <tfoot className="bg-slate-100 sticky bottom-0 z-20 border-t-2 border-slate-300">
                        <tr>{displayCols.map(renderFooter)}</tr>
                    </tfoot>
                </table>
                {items.length === 0 && (
                    <div className="text-center py-12 text-slate-500">No budget lines selected.</div>
                )}
            </div>
        </div>
    );
}

// ─── Main exported component ──────────────────────────────────────────────────

export function SupplementaryBudgetGrid({
    items = [],
    suppNumber,
    onSuppNumberChange,
    formData = {},
    onFieldChange,
    onAddLine,        // (hoas: HoAEntry[]) => void — called when lines are added via dialog
    onSaveDraft,
    onSubmit,
    onClose,
    isSubmitting = false,
    isSaving = false,
    isSubmitted = false,
    errors = {},
}) {
    const navigate = useNavigate();
    const mainRef = useRef(null);

    const [viewMode, setViewMode] = useState('table'); // 'grid' | 'table'
    const [searchQuery, setSearchQuery] = useState('');
    const [serialSearch, setSerialSearch] = useState('');
    const [collapsedCards, setCollapsedCards] = useState(new Set());
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [hoaOpen, setHoaOpen] = useState(false);
    // Set of lineIds the BCO has explicitly confirmed
    const [confirmedLines, setConfirmedLines] = useState(new Set());

    const toggleConfirm = useCallback((lineId) => {
        setConfirmedLines((prev) => {
            const next = new Set(prev);
            next.has(lineId) ? next.delete(lineId) : next.add(lineId);
            return next;
        });
    }, []);

    // Table state
    const [visibleColumns, setVisibleColumns] = useState(new Set(DEFAULT_VISIBLE));
    const [columnColors, setColumnColors] = useState({});
    const [columnFilters, setColumnFilters] = useState({});
    const [activeFilterColumn, setActiveFilterColumn] = useState(null);
    const [showColorPicker, setShowColorPicker] = useState(null);

    const cardRefs = useRef({});

    const FY = getCurrentFY();
    const DEPT = 'Finance Department, Govt. of M.P.';
    const BCO_NAME = 'Sunita Patel — Budget Officer';
    const BCO_CODE = 'BCO/FIN/2304';

    const confirmedCount = confirmedLines.size;
    const completedCount = useMemo(
        () => items.filter((l) => isLineComplete(formData[l.id])).length,
        [items, formData]
    );

    const filteredItems = useMemo(() => {
        const q = searchQuery.toLowerCase().trim();
        if (!q) return items;
        return items.filter((item) => {
            const schemeCode = item.scheme?.match(/\((\d+)\)/)?.[1] || '';
            return (
                item.scheme?.toLowerCase().includes(q) ||
                schemeCode.toLowerCase().includes(q) ||
                item.schemeNomenclature?.toLowerCase().includes(q) ||
                item.demandNo?.toLowerCase().includes(q) ||
                item.majorHead?.toLowerCase().includes(q) ||
                item.subMajorHead?.toLowerCase().includes(q) ||
                item.minorHead?.toLowerCase().includes(q) ||
                item.segmentHead?.toLowerCase().includes(q) ||
                item.objectHead?.toLowerCase().includes(q) ||
                item.detailHead?.toLowerCase().includes(q) ||
                item.chargedOrVoted?.toLowerCase().includes(q)
            );
        });
    }, [items, searchQuery]);

    const handleSerialChange = (value) => {
        const clean = value.replace(/\D/g, '');
        setSerialSearch(clean);
        if (clean) {
            const target = items.find((i) => i.srNo === clean || String(items.indexOf(i) + 1) === clean);
            if (target && cardRefs.current[target.id]) {
                cardRefs.current[target.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
                const el = cardRefs.current[target.id];
                if (el) {
                    el.style.boxShadow = '0 0 0 3px #3b82f6';
                    setTimeout(() => { el.style.boxShadow = ''; }, 2000);
                }
            }
        }
    };

    const toggleCollapse = useCallback((id) => {
        setCollapsedCards((prev) => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
        });
    }, []);

    const toggleColumn = (key) => {
        const col = COLUMNS.find((c) => c.key === key);
        if (col?.sticky) return;
        setVisibleColumns((prev) => {
            const next = new Set(prev);
            next.has(key) ? next.delete(key) : next.add(key);
            return next;
        });
    };

    const viewToggle = (
        <div className="bg-slate-100 rounded-lg p-1 flex gap-1">
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('grid')}
                className={cn('gap-2 px-3 h-8', viewMode === 'grid' ? 'bg-white text-blue-700 shadow-sm hover:bg-white' : 'text-slate-600 hover:bg-slate-200')}
            >
                <Layers size={16} /> Card View
            </Button>
            <Button
                variant="ghost"
                size="sm"
                onClick={() => setViewMode('table')}
                className={cn('gap-2 px-3 h-8', viewMode === 'table' ? 'bg-white text-blue-700 shadow-sm hover:bg-white' : 'text-slate-600 hover:bg-slate-200')}
            >
                <RotateCcw size={16} className="hidden" />
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><rect x="1" y="2" width="14" height="2.5" rx="1" fill="currentColor"/><rect x="1" y="6.75" width="14" height="2.5" rx="1" fill="currentColor"/><rect x="1" y="11.5" width="14" height="2.5" rx="1" fill="currentColor"/></svg>
                Table View
            </Button>
        </div>
    );

    return (
        <div className="h-screen flex flex-col bg-slate-50">
            {/* ── Fixed Header ── */}
            <header className="flex-shrink-0 bg-slate-50 px-[40px] pt-4">
                <div className="w-full">
                    {/* Page title */}
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                            <div className="h-14 w-14 -ml-2 rounded-xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center flex-shrink-0">
                                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/></svg>
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                                    Supplementary Budget Estimation
                                </h1>
                                <p className="text-sm text-slate-500 font-medium">
                                    BCO Creator — Fill supplementary estimates for selected budget lines
                                </p>
                            </div>
                        </div>
                        <div className="text-right">
                            <div className="inline-flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                                <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                                <span className="text-sm font-bold text-indigo-700">Financial Year {FY}</span>
                            </div>
                        </div>
                    </div>

                    {/* Summary strip */}
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                {/* Dept + BCO + Supp No */}
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-medium">Department</p>
                                    <p className="text-sm font-semibold text-slate-900 mt-0.5">{DEPT}</p>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-medium">BCO Name</p>
                                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                                        {BCO_NAME}
                                        <span className="ml-2 text-[11px] font-mono font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded">
                                            {BCO_CODE}
                                        </span>
                                    </p>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                <div>
                                    <p className="text-xs text-slate-500 uppercase font-medium">Supplementary No.</p>
                                    <Select value={suppNumber} onValueChange={onSuppNumberChange} disabled={isSubmitted}>
                                        <SelectTrigger className="h-8 text-sm font-semibold border-blue-200 w-44 mt-0.5">
                                            <SelectValue />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {SUPP_NUMBERS.map((o) => <SelectItem key={o.value} value={o.value}>{o.label}</SelectItem>)}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                {/* Stats */}
                                <div className="flex items-center gap-3">
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Total Lines</p>
                                        <p className="text-xl font-bold text-slate-900">{items.length}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                        <CheckCircle2 className="text-emerald-600" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Confirmed</p>
                                        <p className="text-xl font-bold text-slate-900">{confirmedCount}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                        <Clock className="text-amber-600" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Pending</p>
                                        <p className="text-xl font-bold text-slate-900">{items.length - confirmedCount}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                {/* Progress */}
                                <div className="flex-1 max-w-xs">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-xs text-slate-500 uppercase font-medium">Confirmed</p>
                                        <p className="text-sm font-semibold text-slate-700">{confirmedCount}/{items.length}</p>
                                    </div>
                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-300"
                                            style={{ width: `${items.length > 0 ? (confirmedCount / items.length) * 100 : 0}%` }}
                                        />
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                {viewToggle}
                                <Button variant="outline" className="gap-2" onClick={() => navigate(-1)}>
                                    <ArrowLeft size={16} /> Back
                                </Button>
                            </div>
                        </div>
                    </div>

                    {/* Search & filter toolbar */}
                    <div className="flex items-center gap-3 pb-4">
                        {viewMode === 'grid' && (
                            <Input
                                type="text"
                                placeholder="Sr."
                                className="w-20 h-12 bg-white border-slate-200 rounded-lg text-center font-mono font-semibold"
                                value={serialSearch}
                                onChange={(e) => handleSerialChange(e.target.value)}
                            />
                        )}
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <Input
                                placeholder="Search by scheme, demand, major, sub-major, minor, segment, object, detail head…"
                                className="pl-11 h-12 bg-white border-slate-200 rounded-lg text-base"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        {/* Add New Budget Line */}
                        {!isSubmitted && onAddLine && (
                            <Button
                                variant="outline"
                                className="gap-2 h-12 border-emerald-400 text-emerald-700 hover:bg-emerald-50 flex-shrink-0"
                                onClick={() => setHoaOpen(true)}
                            >
                                <Plus size={16} />
                                Add New HoA
                            </Button>
                        )}

                        {/* Column visibility (table only) */}
                        {viewMode === 'table' && (
                            <Popover>
                                <PopoverTrigger asChild>
                                    <Button variant="outline" size="sm" className="gap-2 h-12">
                                        <Columns size={14} />
                                        <span>Columns</span>
                                        <span className="bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full font-medium">
                                            {visibleColumns.size}/{COLUMNS.length}
                                        </span>
                                    </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-72 p-3" align="end">
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between">
                                            <h4 className="font-semibold text-sm text-slate-900">Toggle Columns</h4>
                                            <div className="flex gap-1">
                                                <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={() => setVisibleColumns(new Set(COLUMNS.map((c) => c.key)))}>
                                                    <Eye size={12} className="mr-1" /> All
                                                </Button>
                                                <Button variant="ghost" size="sm" className="h-7 text-xs px-2" onClick={() => setVisibleColumns(new Set(COLUMNS.filter((c) => c.sticky || c.editable).map((c) => c.key)))}>
                                                    <EyeOff size={12} className="mr-1" /> Essential
                                                </Button>
                                            </div>
                                        </div>
                                        <div className="border-t pt-2 max-h-64 overflow-y-auto space-y-1">
                                            {COLUMNS.map((col) => (
                                                <label key={col.key} className={cn('flex items-center gap-2 p-1.5 rounded cursor-pointer hover:bg-slate-50', col.sticky && 'bg-blue-50')}>
                                                    <Checkbox checked={visibleColumns.has(col.key)} onCheckedChange={() => toggleColumn(col.key)} disabled={col.sticky} />
                                                    <span className={cn('text-xs flex-1', col.sticky ? 'text-blue-700 font-medium' : 'text-slate-700')}>
                                                        {col.label.split('\n')[0]}
                                                    </span>
                                                    {col.sticky && <span className="text-[10px] text-blue-500 bg-blue-100 px-1.5 py-0.5 rounded">Fixed</span>}
                                                    {col.editable && !col.sticky && <span className="text-[10px] text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded">Input</span>}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </PopoverContent>
                            </Popover>
                        )}

                        {/* Collapse/Expand all (card view) */}
                        {viewMode === 'grid' && (
                            <div className="flex items-center border rounded-lg overflow-hidden">
                                <Button variant="ghost" size="sm" className="h-12 px-3 rounded-none border-r text-slate-600 hover:text-slate-900 hover:bg-slate-100" onClick={() => setCollapsedCards(new Set())}>
                                    <ChevronDown size={16} className="mr-1" /> Expand All
                                </Button>
                                <Button variant="ghost" size="sm" className="h-12 px-3 rounded-none text-slate-600 hover:text-slate-900 hover:bg-slate-100" onClick={() => setCollapsedCards(new Set(items.map((i) => i.id)))}>
                                    <ChevronUp size={16} className="mr-1" /> Collapse All
                                </Button>
                            </div>
                        )}
                    </div>
                </div>
            </header>

            {/* ── Scrollable content ── */}
            <main
                ref={mainRef}
                onScroll={(e) => setShowScrollTop(e.currentTarget.scrollTop > 200)}
                className={cn('flex-1 overflow-y-auto px-[40px] pb-6 relative', viewMode === 'table' && 'flex flex-col overflow-hidden')}
            >
                {viewMode === 'grid' ? (
                    <div className="space-y-4">
                        {filteredItems.map((item, idx) => (
                            <div key={item.id} ref={(el) => { cardRefs.current[item.id] = el; }}>
                                <LineCard
                                    item={item}
                                    index={idx}
                                    data={formData[item.id] || {}}
                                    errors={errors[item.id] || {}}
                                    onChange={(field, value) => onFieldChange(item.id, field, value)}
                                    isSubmitted={isSubmitted}
                                    collapsed={collapsedCards.has(item.id)}
                                    onToggleCollapse={toggleCollapse}
                                    isConfirmed={confirmedLines.has(item.id)}
                                    onConfirm={toggleConfirm}
                                />
                            </div>
                        ))}
                        {filteredItems.length === 0 && (
                            <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                                <Search size={48} className="mb-4 opacity-30" />
                                <p className="text-lg font-medium text-slate-600">No budget lines found</p>
                                <p className="text-sm">Try adjusting your search</p>
                            </div>
                        )}
                    </div>
                ) : (
                    <TableView
                        items={filteredItems}
                        formData={formData}
                        errors={errors}
                        onChange={onFieldChange}
                        isSubmitted={isSubmitted}
                        confirmedLines={confirmedLines}
                        onToggleConfirm={toggleConfirm}
                        visibleColumns={visibleColumns}
                        columnColors={columnColors}
                        columnFilters={columnFilters}
                        activeFilterColumn={activeFilterColumn}
                        showColorPicker={showColorPicker}
                        setActiveFilterColumn={setActiveFilterColumn}
                        setShowColorPicker={setShowColorPicker}
                        setColumnColors={setColumnColors}
                        setColumnFilters={setColumnFilters}
                    />
                )}
            </main>

            {/* ── Footer ── */}
            {isSubmitted ? (
                <footer className="flex-shrink-0 bg-emerald-50 border border-emerald-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-emerald-800">
                            <CheckCircle2 size={18} className="text-emerald-600" />
                            <span className="text-sm font-semibold">Successfully submitted to BCO Verifier</span>
                        </div>
                        <Button variant="outline" size="sm" className="gap-2" onClick={onClose}>
                            <X size={14} /> Close
                        </Button>
                    </div>
                </footer>
            ) : (
                <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="w-full flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold text-emerald-700">{confirmedCount}</span>
                                <span className="text-slate-400"> / </span>
                                <span>{items.length}</span>
                                <span className="ml-1">estimations confirmed</span>
                            </div>
                            {Object.keys(errors).length > 0 && (
                                <div className="flex items-center gap-1.5 text-red-600 text-sm">
                                    <AlertCircle size={16} />
                                    <span>{Object.keys(errors).length} line(s) have errors</span>
                                </div>
                            )}
                        </div>
                        <div className="flex items-center gap-3">
                            <Button variant="outline" size="sm" className="gap-2" onClick={onClose}>
                                <X size={14} /> Close
                            </Button>
                            <Button variant="outline" size="sm" className="gap-2" onClick={onSaveDraft} disabled={isSaving}>
                                <Save size={14} />
                                {isSaving ? 'Saving…' : 'Save Draft'}
                            </Button>
                            <Button
                                size="lg"
                                className="gap-2 bg-blue-600 hover:bg-blue-700 px-6"
                                onClick={onSubmit}
                                disabled={isSubmitting}
                            >
                                <Send size={18} />
                                {isSubmitting ? 'Submitting…' : 'Submit All to BCO Verifier'}
                            </Button>
                        </div>
                    </div>
                </footer>
            )}

            {/* Scroll to top */}
            {showScrollTop && viewMode === 'grid' && (
                <button
                    onClick={() => mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
                    className="fixed bottom-24 right-2 z-50 h-8 w-8 rounded-full bg-slate-400/50 text-white shadow-md hover:bg-blue-600 hover:scale-125 transition-all duration-300 flex items-center justify-center opacity-60 hover:opacity-100"
                >
                    <ArrowUp size={14} />
                </button>
            )}

            {/* HoA Mapping Dialog — Add New Budget Line */}
            {onAddLine && (
                <HoAMappingDialog
                    open={hoaOpen}
                    onOpenChange={setHoaOpen}
                    schemeCode={null}
                    onConfirm={(hoas) => {
                        onAddLine(hoas);
                        setHoaOpen(false);
                    }}
                />
            )}
        </div>
    );
}
