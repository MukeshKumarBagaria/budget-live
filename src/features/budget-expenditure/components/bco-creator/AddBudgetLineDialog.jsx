import { useMemo, useState } from 'react';
import { Plus, Search } from 'lucide-react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/features/budget-expenditure/components/primitives/dialog';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { Input } from '@/features/budget-expenditure/components/primitives/input';
import {
    getAccountNatureFromMajorHead,
    searchHoAMaster,
} from '@/features/budget-expenditure/data/bcoCreatorMocks';
import { cn } from '@/lib/utils';

const NATURE_BADGE = {
    capital: 'bg-purple-100 text-purple-700',
    revenue: 'bg-blue-100 text-blue-700',
    loan: 'bg-amber-100 text-amber-700',
    public: 'bg-slate-100 text-slate-700',
    unknown: 'bg-slate-100 text-slate-600',
};

/**
 * Add Budget Line dialog.
 *
 * - Lists active HoA Masters (optionally filtered to current scheme).
 * - Identifies Capital vs Revenue nature instantly from Major Head.
 * - Confirms the token amount (₹1 in Thousands).
 * - No new HoA creation is permitted here (acceptance criteria).
 */
export function AddBudgetLineDialog({ open, onOpenChange, schemeCode, onConfirm }) {
    const [query, setQuery] = useState('');
    const [filter, setFilter] = useState('scheme'); // 'scheme' | 'all'
    const [selectedId, setSelectedId] = useState(null);

    const list = useMemo(
        () =>
            searchHoAMaster({
                schemeCode: filter === 'scheme' ? schemeCode : undefined,
                query,
            }),
        [query, filter, schemeCode]
    );

    const selected = list.find((h) => h.id === selectedId) || null;
    const selectedNature = selected ? getAccountNatureFromMajorHead(selected.majorHead) : null;

    const close = () => {
        setSelectedId(null);
        setQuery('');
        onOpenChange(false);
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl">
                <DialogHeader>
                    <DialogTitle>Add New Budget Line</DialogTitle>
                    <DialogDescription>
                        Select an existing HoA Master to open a new budget line under this scheme.
                        Nature (Capital / Revenue) is identified from the Major Head.
                    </DialogDescription>
                </DialogHeader>

                <div className="flex items-center gap-2">
                    <div className="relative flex-1">
                        <Search
                            size={14}
                            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                        />
                        <Input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="pl-9 h-9 text-sm"
                            placeholder="Search by major head, description, object head..."
                        />
                    </div>
                    <div className="flex items-center bg-slate-100 rounded-md p-0.5 text-xs">
                        <button
                            onClick={() => setFilter('scheme')}
                            className={cn(
                                'px-2 py-1 rounded',
                                filter === 'scheme'
                                    ? 'bg-white shadow text-slate-800'
                                    : 'text-slate-500'
                            )}
                        >
                            Scheme {schemeCode}
                        </button>
                        <button
                            onClick={() => setFilter('all')}
                            className={cn(
                                'px-2 py-1 rounded',
                                filter === 'all'
                                    ? 'bg-white shadow text-slate-800'
                                    : 'text-slate-500'
                            )}
                        >
                            All
                        </button>
                    </div>
                </div>

                <div className="max-h-[300px] overflow-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-xs">
                        <thead className="bg-slate-100 sticky top-0">
                            <tr className="text-slate-700">
                                <th className="px-2 py-1.5 text-left">Major</th>
                                <th className="px-2 py-1.5 text-left">Sub-Major</th>
                                <th className="px-2 py-1.5 text-left">Minor</th>
                                <th className="px-2 py-1.5 text-left">Scheme</th>
                                <th className="px-2 py-1.5 text-left">Detail / Object</th>
                                <th className="px-2 py-1.5 text-left">Description</th>
                                <th className="px-2 py-1.5 text-center">Nature</th>
                            </tr>
                        </thead>
                        <tbody>
                            {list.map((h) => {
                                const nature = getAccountNatureFromMajorHead(h.majorHead);
                                return (
                                    <tr
                                        key={h.id}
                                        onClick={() => setSelectedId(h.id)}
                                        className={cn(
                                            'border-t border-slate-200 cursor-pointer',
                                            selectedId === h.id ? 'bg-blue-50' : 'hover:bg-slate-50'
                                        )}
                                    >
                                        <td className="px-2 py-1.5 font-mono">{h.majorHead}</td>
                                        <td className="px-2 py-1.5 font-mono">{h.subMajorHead}</td>
                                        <td className="px-2 py-1.5 font-mono">{h.minorHead}</td>
                                        <td className="px-2 py-1.5 font-mono">{h.schemeCode}</td>
                                        <td className="px-2 py-1.5 font-mono">
                                            {h.objectHead}-{h.detailHead}
                                        </td>
                                        <td className="px-2 py-1.5">{h.description}</td>
                                        <td className="px-2 py-1.5 text-center">
                                            <span
                                                className={cn(
                                                    'px-1.5 py-0.5 rounded text-[10px]',
                                                    NATURE_BADGE[nature.kind]
                                                )}
                                            >
                                                {nature.label}
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {list.length === 0 && (
                                <tr>
                                    <td
                                        colSpan={7}
                                        className="px-2 py-4 text-center italic text-slate-500"
                                    >
                                        No HoA Masters found.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {selected && (
                    <div className="rounded-lg border border-blue-200 bg-blue-50 px-3 py-2 text-xs">
                        <div className="font-semibold text-blue-900 mb-1">Selected HoA</div>
                        <div className="grid grid-cols-2 gap-x-3 gap-y-0.5 text-blue-800">
                            <span>
                                <strong>Major Head:</strong> {selected.majorHead}
                            </span>
                            <span>
                                <strong>Nature:</strong> {selectedNature.label}
                            </span>
                            <span>
                                <strong>Object / Detail:</strong> {selected.objectHead}-{selected.detailHead}
                            </span>
                            <span>
                                <strong>Token Amount:</strong> ₹1 (Thousand)
                            </span>
                        </div>
                    </div>
                )}

                <DialogFooter>
                    <Button variant="outline" onClick={close}>
                        Cancel
                    </Button>
                    <Button
                        className="gap-1 bg-blue-600 hover:bg-blue-700"
                        disabled={!selected}
                        onClick={() => {
                            if (!selected) return;
                            onConfirm(selected);
                            close();
                        }}
                    >
                        <Plus size={14} /> Open Budget Line
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
