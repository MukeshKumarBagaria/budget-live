/**
 * HoAMappingDialog — Head of Account (HoA) Mapping popup.
 *
 * Used in:
 *   - BCO Budget Expenditure  → Add New HoA
 *   - BCO Supplementary Budget → Add New HoA
 *
 * UX:
 *   • ONE credit-card style card at the top showing the current entry being
 *     filled. User can type directly on the card fields or use the dropdowns.
 *   • "Add to List" button appends the current entry to a table below and
 *     resets the card for the next entry.
 *   • Table of added lines with Remove button per row.
 *   • "Open X HoAs" footer button confirms all tabled lines in one shot.
 *   • Scheme code locked (amber highlight) when provided by the caller.
 */

import { useMemo, useRef, useState } from 'react';
import { Eye, EyeOff, Plus, Trash2, X } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/features/budget-expenditure/components/primitives/dialog';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/features/budget-expenditure/components/primitives/select';
import { cn } from '@/lib/utils';
import { MOCK_BUDGET_LINE_ITEMS } from '@/features/budget-expenditure/data/mockData';
import { getAccountNatureFromMajorHead } from '@/features/budget-expenditure/data/bcoCreatorMocks';

// ─── Master data helpers ──────────────────────────────────────────────────────

function unique(arr) {
    return [...new Set(arr.filter(Boolean))].sort();
}

function filterItems(f = {}) {
    return MOCK_BUDGET_LINE_ITEMS.filter((i) => {
        if (f.demandNo && i.demandNo !== f.demandNo) return false;
        if (f.majorHead && i.majorHead !== f.majorHead) return false;
        if (f.subMajorHead && i.subMajorHead !== f.subMajorHead) return false;
        if (f.minorHead && i.minorHead !== f.minorHead) return false;
        if (f.segmentHead && i.segmentHead !== f.segmentHead) return false;
        if (f.schemeCode) {
            const sc = i.scheme?.match(/\((\d+)\)/)?.[1];
            if (sc !== f.schemeCode) return false;
        }
        if (f.objectHead && i.objectHead !== f.objectHead) return false;
        return true;
    });
}

const DEV_OPTIONS = [
    { value: '', label: '— Select —' },
    { value: 'GEN', label: 'General' },
    { value: 'SCST', label: 'SC/ST' },
    { value: 'WOMEN', label: 'Women' },
    { value: 'MINOR', label: 'Minority' },
];

const CV_OPTIONS = [
    { value: '', label: '— Select —' },
    { value: 'Voted', label: 'Voted (V)' },
    { value: 'Charged', label: 'Charged (C)' },
];

const NATURE_STYLES = {
    capital: { bg: 'from-violet-900 via-purple-800 to-indigo-900', badge: 'bg-violet-400/20 text-violet-200 border-violet-400/30' },
    revenue: { bg: 'from-blue-900 via-blue-800 to-cyan-900',      badge: 'bg-cyan-400/20 text-cyan-200 border-cyan-400/30' },
    loan:    { bg: 'from-amber-900 via-orange-800 to-yellow-900',  badge: 'bg-amber-400/20 text-amber-200 border-amber-400/30' },
    public:  { bg: 'from-slate-800 via-slate-700 to-slate-900',    badge: 'bg-slate-300/20 text-slate-200 border-slate-300/30' },
    unknown: { bg: 'from-slate-800 via-slate-700 to-gray-900',     badge: 'bg-slate-300/20 text-slate-200 border-slate-300/30' },
};

function emptyEntry() {
    return { demandNo: '', majorHead: '', subMajorHead: '', minorHead: '', segmentHead: '', devHead: '', objectHead: '', detailHead: '', chargedOrVoted: '' };
}

function isComplete(e) {
    return !!(e.demandNo && e.majorHead && e.subMajorHead && e.minorHead &&
              e.segmentHead && e.objectHead && e.detailHead && e.chargedOrVoted);
}

// ─── Inline card input ────────────────────────────────────────────────────────

function CardInput({ label, value, onChange, maxLen, w, valid, placeholder, locked }) {
    const ref = useRef(null);
    return (
        <div className="flex flex-col items-center gap-0.5" onClick={() => !locked && ref.current?.focus()}>
            <span className="text-[8px] font-bold uppercase tracking-[0.15em] text-white/40 select-none leading-none">{label}</span>
            {locked ? (
                <div className="flex items-center justify-center rounded-md px-1.5 py-1 border border-amber-400/60 bg-amber-400/15 min-w-[2.5rem]" style={{ width: w }}>
                    <span className="font-mono text-sm font-bold text-amber-300 tracking-wider">{value || '——'}</span>
                </div>
            ) : (
                <input
                    ref={ref}
                    value={value}
                    onChange={(e) => onChange(e.target.value.toUpperCase())}
                    maxLength={maxLen}
                    placeholder={placeholder || '·'.repeat(maxLen)}
                    style={{ width: w }}
                    className={cn(
                        'text-center font-mono text-sm font-bold rounded-md px-1.5 py-1 border transition-all duration-150 outline-none min-w-[2rem]',
                        'placeholder:text-white/20 placeholder:font-normal',
                        !value
                            ? 'bg-white/5 border-white/15 text-white/50 focus:bg-white/10 focus:border-white/30 focus:text-white'
                            : valid === true
                            ? 'bg-emerald-500/15 border-emerald-400/60 text-emerald-300'
                            : valid === false
                            ? 'bg-red-500/15 border-red-400/60 text-red-300'
                            : 'bg-white/10 border-white/25 text-white'
                    )}
                />
            )}
        </div>
    );
}

// ─── Credit card ──────────────────────────────────────────────────────────────

function HoACard({ entry, schemeCode, onCardChange, validity }) {
    const nature = useMemo(() => getAccountNatureFromMajorHead(entry.majorHead), [entry.majorHead]);
    const ns = NATURE_STYLES[nature?.kind || 'unknown'];
    const cv = entry.chargedOrVoted === 'Voted' ? 'V' : entry.chargedOrVoted === 'Charged' ? 'C' : '';
    const ready = isComplete(entry);

    return (
        <div className={cn('relative rounded-2xl overflow-hidden bg-gradient-to-br shadow-xl', ns.bg)} style={{ minHeight: 168 }}>
            {/* Grid pattern */}
            <svg className="absolute inset-0 w-full h-full opacity-[0.06] pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                <defs>
                    <pattern id="hoa-g" width="28" height="28" patternUnits="userSpaceOnUse">
                        <path d="M 28 0 L 0 0 0 28" fill="none" stroke="white" strokeWidth="0.6"/>
                        <circle cx="0" cy="0" r="1.5" fill="white"/>
                        <circle cx="28" cy="28" r="1.5" fill="white"/>
                    </pattern>
                </defs>
                <rect width="100%" height="100%" fill="url(#hoa-g)"/>
            </svg>
            <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white/5 pointer-events-none"/>
            <div className="absolute -bottom-8 -left-8 w-32 h-32 rounded-full bg-white/5 pointer-events-none"/>

            <div className="relative z-10 p-5 flex flex-col gap-3">
                {/* Header row */}
                <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                        <div className="w-9 h-6 rounded bg-gradient-to-br from-amber-300 to-yellow-500 shadow-md flex items-center justify-center flex-shrink-0">
                            <div className="w-5 h-3.5 rounded-sm border border-amber-700/30 bg-yellow-400/40 grid grid-cols-2 gap-0.5 p-0.5">
                                <div className="bg-amber-600/40 rounded-sm"/><div className="bg-amber-600/40 rounded-sm"/>
                                <div className="bg-amber-600/40 rounded-sm"/><div className="bg-amber-600/40 rounded-sm"/>
                            </div>
                        </div>
                        <div>
                            <p className="text-[9px] font-bold text-white/50 uppercase tracking-widest leading-none">Govt. of M.P.</p>
                            <p className="text-xs font-bold text-white/80 tracking-wide mt-0.5">Head of Account</p>
                        </div>
                    </div>
                    <div className="flex items-end gap-0.5 opacity-40 mt-1">
                        {[3,5,4,7,6,8,5].map((h,i) => <div key={i} className="w-1.5 bg-white rounded-t-sm" style={{height: h*3}}/>)}
                    </div>
                </div>

                {/* Inline editable HOA fields */}
                <div className="flex items-end gap-1 flex-wrap">
                    <CardInput label="Demand" value={entry.demandNo} onChange={(v) => onCardChange('demandNo', v)} maxLen={3} w="3rem" valid={validity.demandNo} placeholder="006"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Major" value={entry.majorHead} onChange={(v) => onCardChange('majorHead', v)} maxLen={4} w="3.5rem" valid={validity.majorHead} placeholder="2054"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Sub Maj" value={entry.subMajorHead} onChange={(v) => onCardChange('subMajorHead', v)} maxLen={2} w="2.5rem" valid={validity.subMajorHead} placeholder="00"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Minor" value={entry.minorHead} onChange={(v) => onCardChange('minorHead', v)} maxLen={3} w="3rem" valid={validity.minorHead} placeholder="095"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Segment" value={entry.segmentHead} onChange={(v) => onCardChange('segmentHead', v)} maxLen={4} w="3.5rem" valid={validity.segmentHead} placeholder="9999"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Scheme" value={schemeCode || '——'} onChange={() => {}} maxLen={4} w="3.5rem" locked/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Dev" value={entry.devHead} onChange={(v) => onCardChange('devHead', v)} maxLen={5} w="3rem" placeholder="GEN"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="C/V" value={cv} onChange={(v) => onCardChange('chargedOrVoted', v === 'V' ? 'Voted' : v === 'C' ? 'Charged' : '')} maxLen={1} w="2rem" valid={validity.chargedOrVoted} placeholder="V"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Object" value={entry.objectHead} onChange={(v) => onCardChange('objectHead', v)} maxLen={2} w="2.5rem" valid={validity.objectHead} placeholder="11"/>
                    <span className="text-white/30 text-sm pb-1.5 font-bold">–</span>
                    <CardInput label="Detail" value={entry.detailHead} onChange={(v) => onCardChange('detailHead', v)} maxLen={3} w="3rem" valid={validity.detailHead} placeholder="001"/>
                </div>

                {/* Footer row */}
                <div className="flex items-center justify-between">
                    <span className={cn('text-[10px] font-bold px-2.5 py-1 rounded-full border backdrop-blur-sm', ns.badge)}>
                        {nature?.label || 'Head of Account'}
                    </span>
                    {ready ? (
                        <span className="text-[10px] text-emerald-300 font-semibold flex items-center gap-1">
                            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><circle cx="6" cy="6" r="5.5" stroke="#34d399" strokeWidth="1"/><path d="M3.5 6l1.5 1.5 3-3" stroke="#34d399" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
                            Ready to add
                        </span>
                    ) : (
                        <span className="text-[10px] text-white/30">Fill required fields (*)</span>
                    )}
                </div>
            </div>
        </div>
    );
}

// ─── Cascading dropdowns ──────────────────────────────────────────────────────

function DropdownGrid({ entry, onChange, schemeCode }) {
    const demandOpts = useMemo(() => unique(MOCK_BUDGET_LINE_ITEMS.map((i) => i.demandNo)), []);
    const majorOpts  = useMemo(() => unique(filterItems({ demandNo: entry.demandNo || undefined }).map((i) => i.majorHead)), [entry.demandNo]);
    const subOpts    = useMemo(() => unique(filterItems({ demandNo: entry.demandNo || undefined, majorHead: entry.majorHead || undefined }).map((i) => i.subMajorHead)), [entry.demandNo, entry.majorHead]);
    const minorOpts  = useMemo(() => unique(filterItems({ demandNo: entry.demandNo || undefined, majorHead: entry.majorHead || undefined, subMajorHead: entry.subMajorHead || undefined }).map((i) => i.minorHead)), [entry.demandNo, entry.majorHead, entry.subMajorHead]);
    const segOpts    = useMemo(() => unique(filterItems({ demandNo: entry.demandNo || undefined, majorHead: entry.majorHead || undefined, subMajorHead: entry.subMajorHead || undefined, minorHead: entry.minorHead || undefined }).map((i) => i.segmentHead)), [entry.demandNo, entry.majorHead, entry.subMajorHead, entry.minorHead]);
    const objOpts    = useMemo(() => unique(filterItems({ demandNo: entry.demandNo || undefined, majorHead: entry.majorHead || undefined, subMajorHead: entry.subMajorHead || undefined, minorHead: entry.minorHead || undefined, segmentHead: entry.segmentHead || undefined, schemeCode: schemeCode || undefined }).map((i) => i.objectHead)), [entry.demandNo, entry.majorHead, entry.subMajorHead, entry.minorHead, entry.segmentHead, schemeCode]);
    const detOpts    = useMemo(() => unique(filterItems({ demandNo: entry.demandNo || undefined, majorHead: entry.majorHead || undefined, subMajorHead: entry.subMajorHead || undefined, minorHead: entry.minorHead || undefined, segmentHead: entry.segmentHead || undefined, schemeCode: schemeCode || undefined, objectHead: entry.objectHead || undefined }).map((i) => i.detailHead)), [entry.demandNo, entry.majorHead, entry.subMajorHead, entry.minorHead, entry.segmentHead, entry.objectHead, schemeCode]);

    const set = (field, cascade = []) => (raw) => {
        const value = raw === '__none__' ? '' : raw;
        const next = { ...entry, [field]: value };
        cascade.forEach((f) => { next[f] = ''; });
        onChange(next);
    };

    function DD({ label, value, opts, onV, required = false }) {
        return (
            <div>
                <label className={cn('block text-xs font-semibold mb-1.5', required ? 'text-blue-700' : 'text-slate-600')}>
                    {label}{required && <span className="text-red-500 ml-0.5">*</span>}
                </label>
                <Select value={value || '__none__'} onValueChange={onV}>
                    <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent className="max-h-48">
                        <SelectItem value="__none__">— Select —</SelectItem>
                        {opts.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}
                    </SelectContent>
                </Select>
            </div>
        );
    }

    return (
        <div className="space-y-3 pt-1">
            <div className="grid grid-cols-5 gap-3">
                <DD label="Demand Number" value={entry.demandNo} opts={demandOpts} onV={set('demandNo',['majorHead','subMajorHead','minorHead','segmentHead','objectHead','detailHead'])} required />
                <DD label="Major Head"    value={entry.majorHead} opts={majorOpts} onV={set('majorHead',['subMajorHead','minorHead','segmentHead','objectHead','detailHead'])} required />
                <DD label="Sub Major Head" value={entry.subMajorHead} opts={subOpts} onV={set('subMajorHead',['minorHead','segmentHead','objectHead','detailHead'])} required />
                <DD label="Minor Head"   value={entry.minorHead} opts={minorOpts} onV={set('minorHead',['segmentHead','objectHead','detailHead'])} required />
                <DD label="Segment Code" value={entry.segmentHead} opts={segOpts} onV={set('segmentHead',['objectHead','detailHead'])} required />
            </div>
            <div className="grid grid-cols-4 gap-3">
                <div>
                    <label className="block text-xs font-semibold mb-1.5 text-slate-600">Development Head</label>
                    <Select value={entry.devHead || '__none__'} onValueChange={(v) => onChange({ ...entry, devHead: v === '__none__' ? '' : v })}>
                        <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>{DEV_OPTIONS.map((o) => <SelectItem key={o.value || '__n'} value={o.value || '__n'}>{o.label}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
                <DD label="Object Head" value={entry.objectHead} opts={objOpts} onV={set('objectHead',['detailHead'])} required />
                <DD label="Detail Head" value={entry.detailHead} opts={detOpts} onV={set('detailHead')} required />
                <div>
                    <label className="block text-xs font-semibold mb-1.5 text-blue-700">Charged / Voted<span className="text-red-500 ml-0.5">*</span></label>
                    <Select value={entry.chargedOrVoted || '__none__'} onValueChange={(v) => onChange({ ...entry, chargedOrVoted: v === '__none__' ? '' : v })}>
                        <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
                        <SelectContent>{CV_OPTIONS.map((o) => <SelectItem key={o.value || '__n'} value={o.value || '__n'}>{o.label}</SelectItem>)}</SelectContent>
                    </Select>
                </div>
            </div>
        </div>
    );
}

// ─── Table of added HoA lines ─────────────────────────────────────────────────

function AddedTable({ lines, onRemove, schemeCode }) {
    if (!lines.length) return null;
    return (
        <div className="rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700">
                    Added HoA Lines ({lines.length})
                </span>
                <span className="text-[11px] text-slate-500">Will be opened when you click "Open HoAs"</span>
            </div>
            <table className="w-full text-xs">
                <thead className="bg-slate-50 border-b border-slate-100 text-slate-500 uppercase tracking-wide">
                    <tr>
                        <th className="px-3 py-2 text-left font-semibold">#</th>
                        <th className="px-3 py-2 text-left font-semibold">Budget Head Code</th>
                        <th className="px-3 py-2 text-left font-semibold">Nature</th>
                        <th className="px-3 py-2 text-left font-semibold">C/V</th>
                        <th className="px-3 py-2 w-10"></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                    {lines.map((line, i) => {
                        const sc = schemeCode || line.schemeCode || '';
                        const cv = line.chargedOrVoted === 'Charged' ? 'C' : 'V';
                        const code = [line.demandNo, line.majorHead, line.subMajorHead, line.minorHead, line.segmentHead, sc, cv, line.objectHead, line.detailHead].filter(Boolean).join('-');
                        const n = getAccountNatureFromMajorHead(line.majorHead);
                        return (
                            <tr key={i} className="hover:bg-slate-50 transition-colors">
                                <td className="px-3 py-2.5 text-slate-400 font-medium">{i + 1}</td>
                                <td className="px-3 py-2.5">
                                    <code className="font-mono font-semibold text-slate-900 text-xs">{code}</code>
                                </td>
                                <td className="px-3 py-2.5">
                                    <span className={cn(
                                        'px-2 py-0.5 rounded-full text-[10px] font-semibold border',
                                        n.kind === 'capital'  ? 'bg-violet-50 text-violet-700 border-violet-200' :
                                        n.kind === 'revenue'  ? 'bg-blue-50 text-blue-700 border-blue-200' :
                                        n.kind === 'loan'     ? 'bg-amber-50 text-amber-700 border-amber-200' :
                                                                 'bg-slate-100 text-slate-600 border-slate-200'
                                    )}>
                                        {n.label}
                                    </span>
                                </td>
                                <td className="px-3 py-2.5 font-semibold text-slate-600">{cv === 'C' ? 'Charged' : 'Voted'}</td>
                                <td className="px-3 py-2.5 text-right">
                                    <button
                                        onClick={() => onRemove(i)}
                                        className="text-slate-300 hover:text-red-500 transition-colors p-1 rounded hover:bg-red-50"
                                        title="Remove"
                                    >
                                        <Trash2 size={13} />
                                    </button>
                                </td>
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

// ─── Main dialog ──────────────────────────────────────────────────────────────

/**
 * Props:
 *   open          — dialog visibility
 *   onOpenChange  — (open: boolean) => void
 *   schemeCode    — locks the Scheme field when provided
 *   onConfirm     — (hoas: HoAEntry[]) => void
 */
export function HoAMappingDialog({ open, onOpenChange, schemeCode, onConfirm }) {
    const [current, setCurrent] = useState(emptyEntry());
    const [addedLines, setAddedLines] = useState([]);
    const [showDropdowns, setShowDropdowns] = useState(true);

    const close = () => {
        setCurrent(emptyEntry());
        setAddedLines([]);
        setShowDropdowns(true);
        onOpenChange(false);
    };

    // Options for validity feedback on the card
    const demandOpts = useMemo(() => unique(MOCK_BUDGET_LINE_ITEMS.map((i) => i.demandNo)), []);
    const majorOpts  = useMemo(() => unique(filterItems({ demandNo: current.demandNo || undefined }).map((i) => i.majorHead)), [current.demandNo]);
    const subOpts    = useMemo(() => unique(filterItems({ demandNo: current.demandNo || undefined, majorHead: current.majorHead || undefined }).map((i) => i.subMajorHead)), [current.demandNo, current.majorHead]);
    const minorOpts  = useMemo(() => unique(filterItems({ demandNo: current.demandNo || undefined, majorHead: current.majorHead || undefined, subMajorHead: current.subMajorHead || undefined }).map((i) => i.minorHead)), [current.demandNo, current.majorHead, current.subMajorHead]);
    const segOpts    = useMemo(() => unique(filterItems({ demandNo: current.demandNo || undefined, majorHead: current.majorHead || undefined, subMajorHead: current.subMajorHead || undefined, minorHead: current.minorHead || undefined }).map((i) => i.segmentHead)), [current.demandNo, current.majorHead, current.subMajorHead, current.minorHead]);
    const objOpts    = useMemo(() => unique(filterItems({ demandNo: current.demandNo || undefined, majorHead: current.majorHead || undefined, subMajorHead: current.subMajorHead || undefined, minorHead: current.minorHead || undefined, segmentHead: current.segmentHead || undefined, schemeCode: schemeCode || undefined }).map((i) => i.objectHead)), [current.demandNo, current.majorHead, current.subMajorHead, current.minorHead, current.segmentHead, schemeCode]);
    const detOpts    = useMemo(() => unique(filterItems({ demandNo: current.demandNo || undefined, majorHead: current.majorHead || undefined, subMajorHead: current.subMajorHead || undefined, minorHead: current.minorHead || undefined, segmentHead: current.segmentHead || undefined, schemeCode: schemeCode || undefined, objectHead: current.objectHead || undefined }).map((i) => i.detailHead)), [current.demandNo, current.majorHead, current.subMajorHead, current.minorHead, current.segmentHead, current.objectHead, schemeCode]);

    const validity = {
        demandNo:      current.demandNo     ? demandOpts.includes(current.demandNo)     : undefined,
        majorHead:     current.majorHead    ? majorOpts.includes(current.majorHead)     : undefined,
        subMajorHead:  current.subMajorHead ? subOpts.includes(current.subMajorHead)    : undefined,
        minorHead:     current.minorHead    ? minorOpts.includes(current.minorHead)     : undefined,
        segmentHead:   current.segmentHead  ? segOpts.includes(current.segmentHead)     : undefined,
        objectHead:    current.objectHead   ? objOpts.includes(current.objectHead)      : undefined,
        detailHead:    current.detailHead   ? detOpts.includes(current.detailHead)      : undefined,
        chargedOrVoted: current.chargedOrVoted ? true : undefined,
    };

    const handleCardChange = (field, value) => {
        const next = { ...current, [field]: value };
        const cascade = {
            demandNo:    ['majorHead','subMajorHead','minorHead','segmentHead','objectHead','detailHead'],
            majorHead:   ['subMajorHead','minorHead','segmentHead','objectHead','detailHead'],
            subMajorHead:['minorHead','segmentHead','objectHead','detailHead'],
            minorHead:   ['segmentHead','objectHead','detailHead'],
            segmentHead: ['objectHead','detailHead'],
            objectHead:  ['detailHead'],
        };
        if (cascade[field] && current[field] !== value) {
            cascade[field].forEach((f) => { next[f] = ''; });
        }
        if (field === 'chargedOrVoted') {
            if (value === 'V') next.chargedOrVoted = 'Voted';
            else if (value === 'C') next.chargedOrVoted = 'Charged';
        }
        setCurrent(next);
    };

    const canAdd = isComplete(current);

    const handleAddToList = () => {
        if (!canAdd) return;
        setAddedLines((prev) => [...prev, { ...current }]);
        setCurrent(emptyEntry());
    };

    const removeFromList = (idx) => {
        setAddedLines((prev) => prev.filter((_, i) => i !== idx));
    };

    const handleConfirm = () => {
        if (!addedLines.length) return;
        const resolved = addedLines.map((e) => {
            const sc = schemeCode || e.schemeCode || '';
            const cv = e.chargedOrVoted === 'Charged' ? 'C' : 'V';
            const match = MOCK_BUDGET_LINE_ITEMS.find(
                (item) =>
                    item.demandNo === e.demandNo && item.majorHead === e.majorHead &&
                    item.subMajorHead === e.subMajorHead && item.minorHead === e.minorHead &&
                    item.segmentHead === e.segmentHead && item.objectHead === e.objectHead &&
                    item.detailHead === e.detailHead && item.chargedOrVoted === e.chargedOrVoted &&
                    (!sc || item.scheme?.includes(`(${sc})`))
            );
            const nature = getAccountNatureFromMajorHead(e.majorHead);
            return {
                id: match?.id || `HOA-${[e.demandNo,e.majorHead,e.subMajorHead,e.minorHead,e.segmentHead,sc,cv,e.objectHead,e.detailHead].join('-')}`,
                demandNo: e.demandNo, majorHead: e.majorHead, subMajorHead: e.subMajorHead,
                minorHead: e.minorHead, segmentHead: e.segmentHead, schemeCode: sc,
                objectHead: e.objectHead, detailHead: e.detailHead, chargedOrVoted: cv,
                description: match?.schemeNomenclature || match?.scheme || `${e.majorHead}-${e.objectHead}-${e.detailHead}`,
                active: true, resolvedItem: match || null, nature,
            };
        });
        onConfirm(resolved);
        close();
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-hidden flex flex-col p-0 gap-0">
                <DialogHeader className="px-6 pt-5 pb-4 border-b border-slate-100 flex-shrink-0">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <DialogTitle className="text-lg font-bold text-slate-900">Add New HoA</DialogTitle>
                            <p className="text-sm text-slate-500 mt-0.5">
                                Type on the card <strong>or</strong> use the dropdowns.
                                {schemeCode && <span className="ml-1 font-semibold text-amber-700">Scheme <strong>{schemeCode}</strong> locked.</span>}
                            </p>
                        </div>
                        <button
                            onClick={() => setShowDropdowns((p) => !p)}
                            className="flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50 transition-colors flex-shrink-0 mt-0.5"
                        >
                            {showDropdowns ? <EyeOff size={13} /> : <Eye size={13} />}
                            {showDropdowns ? 'Hide Dropdowns' : 'Show Dropdowns'}
                        </button>
                    </div>
                </DialogHeader>

                {/* Scrollable body */}
                <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
                    {/* ── Single card ── */}
                    <HoACard
                        entry={current}
                        schemeCode={schemeCode}
                        onCardChange={handleCardChange}
                        validity={validity}
                    />

                    {schemeCode && (
                        <p className="text-[11px] text-amber-700 font-medium -mt-2">
                            Scheme Code <strong>{schemeCode}</strong> is locked — other fields are editable on the card or via dropdowns.
                        </p>
                    )}

                    {/* ── Dropdowns ── */}
                    {showDropdowns && (
                        <DropdownGrid entry={current} onChange={setCurrent} schemeCode={schemeCode} />
                    )}

                    {/* ── Add to List button ── */}
                    <div className="flex justify-end pt-1">
                        <Button
                            className={cn(
                                'gap-1.5',
                                canAdd
                                    ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                    : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                            )}
                            disabled={!canAdd}
                            onClick={handleAddToList}
                        >
                            <Plus size={15} />
                            {canAdd ? 'Add to List' : 'Fill required fields to add'}
                        </Button>
                    </div>

                    {/* ── Table of added lines ── */}
                    <AddedTable lines={addedLines} onRemove={removeFromList} schemeCode={schemeCode} />

                    {addedLines.length === 0 && (
                        <p className="text-center text-xs text-slate-400 py-2">
                            Fill the HoA above and click "Add to List". You can add multiple lines before opening.
                        </p>
                    )}
                </div>

                <DialogFooter className="px-6 py-4 border-t border-slate-100 flex-shrink-0 bg-white">
                    <div className="flex items-center justify-between w-full">
                        <p className="text-xs text-slate-500">
                            {addedLines.length === 0
                                ? 'Add at least one HoA mapping to proceed.'
                                : `${addedLines.length} line${addedLines.length > 1 ? 's' : ''} ready.`}
                        </p>
                        <div className="flex items-center gap-2">
                            <Button variant="outline" onClick={close} className="gap-1.5">
                                <X size={14} /> Cancel
                            </Button>
                            <Button
                                className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                                disabled={addedLines.length === 0}
                                onClick={handleConfirm}
                            >
                                <Plus size={14} />
                                Open {addedLines.length > 1 ? `${addedLines.length} HoAs` : 'HoA'}
                            </Button>
                        </div>
                    </div>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
