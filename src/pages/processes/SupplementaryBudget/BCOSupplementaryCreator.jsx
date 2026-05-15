import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';
import { Button } from '@/features/budget-expenditure/components/primitives/button';
import { SchemeLinePicker } from '@/features/supplementary-budget/components/SchemeLinePicker';
import { HoAMappingDialog } from '@/features/budget-expenditure/components/bco-creator';
import {
    fetchSupplementaryBudgetLines,
    fetchSupplementarySchemes,
} from '@/services/supplementaryBudgetApi';

/**
 * BCO Supplementary Budget — Step 1: Scheme & Budget Line Selection.
 *
 * The BCO selects one or more budget lines across any number of schemes.
 * On proceeding, the full line objects are forwarded to the estimation screen
 * via React Router location.state.
 *
 * Route: /supplementary-budget/bco-creator
 */
export default function BCOSupplementaryCreator() {
    const navigate = useNavigate();

    const [schemes, setSchemes] = useState([]);
    const [schemesLoading, setSchemesLoading] = useState(true);

    const [selectedSchemeCode, setSelectedSchemeCode] = useState(null);
    const [budgetLinesByScheme, setBudgetLinesByScheme] = useState({});
    const [budgetLinesLoading, setBudgetLinesLoading] = useState(false);

    // { [schemeCode]: Set<lineId> }
    const [selectedLinesByScheme, setSelectedLinesByScheme] = useState({});
    const [hoaOpen, setHoaOpen] = useState(false);

    // Load schemes on mount
    useEffect(() => {
        setSchemesLoading(true);
        fetchSupplementarySchemes()
            .then((data) => {
                setSchemes(Array.isArray(data) ? data : []);
            })
            .catch(() => toast.error('Failed to load schemes'))
            .finally(() => setSchemesLoading(false));
    }, []);

    // Load budget lines when scheme changes
    const handleSchemeSelect = useCallback((schemeCode) => {
        setSelectedSchemeCode(schemeCode);
        if (!schemeCode) return;
        if (budgetLinesByScheme[schemeCode]) return; // already loaded

        setBudgetLinesLoading(true);
        fetchSupplementaryBudgetLines(schemeCode)
            .then((lines) => {
                setBudgetLinesByScheme((prev) => ({ ...prev, [schemeCode]: lines }));
            })
            .catch(() => toast.error('Failed to load budget lines'))
            .finally(() => setBudgetLinesLoading(false));
    }, [budgetLinesByScheme]);

    const handleToggleLine = useCallback((schemeCode, lineId) => {
        setSelectedLinesByScheme((prev) => {
            const current = new Set(prev[schemeCode] || []);
            current.has(lineId) ? current.delete(lineId) : current.add(lineId);
            return { ...prev, [schemeCode]: current };
        });
    }, []);

    const handleToggleAllForScheme = useCallback((schemeCode, lines, allSelected) => {
        setSelectedLinesByScheme((prev) => {
            const next = new Set(prev[schemeCode] || []);
            if (allSelected) {
                lines.forEach((l) => next.delete(l.id));
            } else {
                lines.forEach((l) => next.add(l.id));
            }
            return { ...prev, [schemeCode]: next };
        });
    }, []);

    // Handle new lines added via HoA Mapping Dialog.
    // The resolved HOA entry is turned into a budget-line-shaped object and
    // injected into the current scheme's selection so it flows to Step 2.
    const handleHoAConfirm = useCallback((hoas) => {
        hoas.forEach((hoa) => {
            const sc = hoa.schemeCode || selectedSchemeCode;
            if (!sc) return;
            const cv = hoa.chargedOrVoted === 'C' ? 'Charged' : 'Voted';
            const lineId = hoa.id;
            // Register as a synthetic budget line in budgetLinesByScheme
            const syntheticLine = {
                id: lineId,
                srNo: lineId,
                demandNo: hoa.demandNo,
                majorHead: hoa.majorHead,
                subMajorHead: hoa.subMajorHead,
                minorHead: hoa.minorHead,
                segmentHead: hoa.segmentHead,
                objectHead: hoa.objectHead,
                detailHead: hoa.detailHead,
                chargedOrVoted: cv,
                budgetHead: [hoa.demandNo, hoa.majorHead, hoa.subMajorHead, hoa.minorHead, hoa.segmentHead, sc, hoa.chargedOrVoted, hoa.objectHead, hoa.detailHead].join('-'),
                scheme: `(${sc}) ${hoa.description}`,
                schemeNomenclature: hoa.description,
                budgetEstimate: 1000,
                expenditure: 0,
                _isCustom: true,
            };
            setBudgetLinesByScheme((prev) => ({
                ...prev,
                [sc]: [...(prev[sc] || []), syntheticLine],
            }));
            // Auto-select the newly added line
            setSelectedLinesByScheme((prev) => {
                const current = new Set(prev[sc] || []);
                current.add(lineId);
                return { ...prev, [sc]: current };
            });
        });
        toast.success(`${hoas.length} budget line${hoas.length > 1 ? 's' : ''} added`);
    }, [selectedSchemeCode]);

    const handleProceed = useCallback((selectedEntries) => {
        if (selectedEntries.length === 0) return;

        // Build the flat list of line objects in the order they were added
        // (grouped by scheme for rendering in SmartBudgetGrid)
        const lines = selectedEntries.map(({ schemeCode, line }) => ({
            ...line,
            // Ensure srNo is set sequentially for the grid
            srNo: String(selectedEntries.findIndex((e) => e.line.id === line.id) + 1),
        }));

        navigate('/supplementary-budget/bco-creator/estimate', {
            state: {
                selectedLines: lines,
                schemeCount: new Set(selectedEntries.map((e) => e.schemeCode)).size,
            },
        });
    }, [navigate]);

    return (
        <div className="h-full flex flex-col bg-slate-50" style={{ fontFamily: 'var(--font-sans)' }}>
            {/* ── Compact clean header ── */}
            <header className="flex-shrink-0 bg-white border-b border-slate-200 px-7 py-3">
                <div className="flex items-center gap-8">

                    {/* LEFT — identity */}
                    <div className="flex-shrink-0 min-w-0">
                        <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">BCO Creator</span>
                            <span className="text-slate-300 text-xs">·</span>
                            <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest">Supplementary Budget</span>
                        </div>
                        <h1 className="text-base font-bold text-slate-900 leading-tight whitespace-nowrap">
                            Select Schemes &amp; Budget Lines
                        </h1>
                    </div>

                    {/* CENTER — compact step cards */}
                    <div className="flex items-center gap-2 flex-1 min-w-0">
                        {/* Step 1 — active */}
                        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg border border-slate-800 bg-slate-900 min-w-0">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white flex items-center justify-center">
                                <span className="text-[11px] font-bold text-slate-900">1</span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none">Current</p>
                                <p className="text-xs font-bold text-white leading-tight mt-0.5">Select Lines</p>
                                <p className="text-[10px] text-slate-400 leading-tight mt-0.5 whitespace-nowrap">Pick schemes &amp; budget lines</p>
                            </div>
                        </div>

                        {/* Arrow */}
                        <svg width="14" height="10" viewBox="0 0 14 10" fill="none" className="text-slate-300 flex-shrink-0">
                            <path d="M1 5h11M8 2l3 3-3 3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>

                        {/* Step 2 — upcoming */}
                        <div className="flex items-center gap-2.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-slate-50 min-w-0">
                            <div className="flex-shrink-0 w-6 h-6 rounded-full border-2 border-slate-300 flex items-center justify-center">
                                <span className="text-[11px] font-bold text-slate-400">2</span>
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-widest leading-none">Next</p>
                                <p className="text-xs font-semibold text-slate-500 leading-tight mt-0.5">Fill Estimates</p>
                                <p className="text-[10px] text-slate-400 leading-tight mt-0.5 whitespace-nowrap">RE, BE1, BE2, BE3 &amp; remarks</p>
                            </div>
                        </div>
                    </div>

                    {/* RIGHT — primary CTA */}
                    <div className="flex-shrink-0 ml-auto">
                        <Button
                            size="sm"
                            className="gap-1.5 bg-blue-600 hover:bg-blue-700 text-white shadow-sm px-4"
                            onClick={() => setHoaOpen(true)}
                        >
                            <Plus size={13} /> Add New HoA
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main */}
            <main className="flex-1 overflow-auto px-6 py-5">
                {schemesLoading ? (
                    <div className="h-48 flex items-center justify-center text-slate-400 text-sm">
                        Loading schemes…
                    </div>
                ) : (
                    <SchemeLinePicker
                        schemes={schemes}
                        selectedSchemeCode={selectedSchemeCode}
                        budgetLinesByScheme={budgetLinesByScheme}
                        budgetLinesLoading={budgetLinesLoading}
                        selectedLinesByScheme={selectedLinesByScheme}
                        onSchemeSelect={handleSchemeSelect}
                        onToggleLine={handleToggleLine}
                        onToggleAllForScheme={handleToggleAllForScheme}
                        onProceed={handleProceed}
                    />
                )}
            </main>

            {/* HoA Mapping Dialog */}
            <HoAMappingDialog
                open={hoaOpen}
                onOpenChange={setHoaOpen}
                schemeCode={selectedSchemeCode}
                onConfirm={handleHoAConfirm}
            />
        </div>
    );
}
