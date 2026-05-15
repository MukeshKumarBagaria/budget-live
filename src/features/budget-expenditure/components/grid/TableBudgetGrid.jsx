import { useState, useMemo, useRef, useEffect } from "react";
import { formatCurrency, MOCK_HISTORICAL_DATA } from "@/features/budget-expenditure/data/mockData";
import { Input } from "@/features/budget-expenditure/components/primitives/input";
import { Button } from "@/features/budget-expenditure/components/primitives/button";
import { Search, Filter, ArrowLeft, Save, Columns, Eye, EyeOff, Upload, Download, RotateCcw, ArrowRight, CheckCircle2, Clock, Layers, Palette, X, FileSpreadsheet, CircleCheck, Circle } from "lucide-react";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { SchemeSelector } from "./SchemeSelector";
import { requiresBreakup } from "@/features/budget-expenditure/data/breakupConfig";
import { BreakupModal } from "./BreakupModal";
import { TrendAnalysisPopup } from "./TrendAnalysisPopup";
const DotLottiePlayer = () => null;
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger
} from "@/features/budget-expenditure/components/primitives/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/features/budget-expenditure/components/primitives/popover";
import { Checkbox } from "@/features/budget-expenditure/components/primitives/checkbox";
const getCurrentFY = () => {
  const today = /* @__PURE__ */ new Date();
  const month = today.getMonth();
  const year = today.getFullYear();
  return month >= 3 ? year : year - 1;
};
const currentFYStart = getCurrentFY();
const FY = {
  prev: `${currentFYStart - 1}-${String(currentFYStart).slice(2)}`,
  curr: `${currentFYStart}-${String(currentFYStart + 1).slice(2)}`,
  next: `${currentFYStart + 1}-${String(currentFYStart + 2).slice(2)}`,
  nextPlus1: `${currentFYStart + 2}-${String(currentFYStart + 3).slice(2)}`,
  nextPlus2: `${currentFYStart + 3}-${String(currentFYStart + 4).slice(2)}`
};
const DETAIL_HEAD_NOMENCLATURE = {
  "000": "Wages",
  "001": "Basic Pay",
  "002": "Telephone",
  "003": "Dearness Allowance",
  "004": "Transport Allowance",
  "005": "Electricity",
  "006": "HRA",
  "007": "CCA",
  "008": "Other Allowances",
  "009": "Medical / POL",
  "010": "LTC",
  "011": "Festival Advance",
  "016": "Grain Advance",
  "018": "Medical Advance",
  "021": "Special Pay",
  "025": "Contractual Payment",
  "030": "Stationery"
};
const OBJECT_HEAD_NOMENCLATURE = {
  "11": "Salaries (Establishment)",
  "12": "Wages",
  "13": "TA/DA",
  "14": "Office Expenses",
  "16": "Publications/Printing",
  "19": "Professional Services",
  "20": "Other Charges",
  "21": "Grants-in-Aid (General)",
  "22": "Office Consumables",
  "23": "Machinery & Equipment",
  "24": "Contributions",
  "26": "Minor Works",
  "27": "IT & Computer",
  "28": "Investment",
  "30": "Outsourced Services",
  "31": "Contractual Services",
  "33": "Subsidies",
  "36": "Grants to Local Bodies",
  "50": "Other Capital",
  "51": "Motor Vehicles"
};
export function TableBudgetGrid({
  role,
  items,
  estimations,
  viewToggle,
  schemes,
  selectedScheme,
  filledSchemes,
  onSchemeSelect,
  onEstimationFieldChange,
  onBatchSubmit,
  canSubmitAllSchemes = true,
  submitBlockReason = "",
  isLoadingWorkspace = false,
  workspaceError = null,
}) {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [savedItems, setSavedItems] = useState(/* @__PURE__ */ new Set());
  const [submittedItems, setSubmittedItems] = useState(/* @__PURE__ */ new Set());
  const [markedFilled, setMarkedFilled] = useState(/* @__PURE__ */ new Set());
  const [breakupModalOpen, setBreakupModalOpen] = useState(false);
  const [activeBreakupLine, setActiveBreakupLine] = useState(null);
  const [breakupData, setBreakupData] = useState({});
  const tableContainerRef = useRef(null);

  useEffect(() => {
    setFormData({});
    setSavedItems(new Set());
    setSubmittedItems(new Set());
    setMarkedFilled(new Set());
  }, [selectedScheme]);

  const [visibleColumns, setVisibleColumns] = useState(/* @__PURE__ */ new Set([
    "srNo",
    "budgetHead",
    "detailCodeNomenclature",
    "trend",
    "bePrev",
    "expPrev",
    "beCurr",
    "allotCurr",
    "expCutoff",
    "proposedExp",
    "totalRE",
    "reOverBE",
    "be1",
    "be1OverBE",
    "be2",
    "be3",
    "remarks",
    "markFilled"
  ]));
  const [columnColors, setColumnColors] = useState({});
  const [showColorPicker, setShowColorPicker] = useState(null);
  const [columnFilters, setColumnFilters] = useState({});
  const [activeFilterColumn, setActiveFilterColumn] = useState(null);
  const colorOptions = [
    { name: "None", value: "" },
    { name: "Blue", value: "bg-blue-50" },
    { name: "Green", value: "bg-green-50" },
    { name: "Yellow", value: "bg-amber-50" },
    { name: "Purple", value: "bg-violet-50" },
    { name: "Pink", value: "bg-pink-50" },
    { name: "Cyan", value: "bg-cyan-50" },
    { name: "Orange", value: "bg-orange-50" },
    { name: "Red", value: "bg-red-50" },
    { name: "Indigo", value: "bg-indigo-50" },
    { name: "Emerald", value: "bg-emerald-50" },
    { name: "Rose", value: "bg-rose-50" },
    { name: "Teal", value: "bg-teal-50" },
    { name: "Lime", value: "bg-lime-50" },
    { name: "Sky", value: "bg-sky-50" },
    { name: "Fuchsia", value: "bg-fuchsia-50" }
  ];
  const getItemFormData = (itemId, prevFormSlice = formData) => {
    const est = estimations.find((e) => e.budgetLineItemId === itemId);
    const base = {
      reviseEstimateCY: est?.reviseEstimateCY || 0,
      budgetEstimateNextYear: est?.budgetEstimateNextYear || 0,
      forwardEstimateY2: est?.forwardEstimateY2 || 0,
      forwardEstimateY3: est?.forwardEstimateY3 || 0,
      remarks: est?.remarks ?? est?.creatorRemarks ?? "",
    };
    return { ...base, ...(prevFormSlice[itemId] || {}) };
  };
  const updateFormData = (itemId, field, value) => {
    setFormData((prev) => ({
      ...prev,
      [itemId]: {
        ...getItemFormData(itemId, prev),
        [field]: value
      }
    }));
    onEstimationFieldChange?.(itemId, field, value);
  };
  const getHistory = (itemId) => {
    return MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === itemId);
  };
  const getCellValue = (item, colKey) => {
    const data = getItemFormData(item.id);
    const history = getHistory(item.id);
    const totalRE = (history?.actualTillDate || 0) + (data.reviseEstimateCY || 0);
    switch (colKey) {
      case "srNo":
        return item.srNo || "";
      case "budgetHead":
        return item.budgetHead || "";
      // Budget head component columns
      case "demandNo":
        return item.demandNo || "";
      case "majorHead":
        return item.majorHead || "";
      case "subMajorHead":
        return item.subMajorHead || "";
      case "minorHead":
        return item.minorHead || "";
      case "segmentHead":
        return item.segmentHead || "";
      case "ddoCode":
        return item.ddoCode || "";
      case "chargedOrVoted":
        return item.chargedOrVoted || "";
      case "objectHead":
        return item.objectHead || "";
      case "detailHead":
        return item.detailHead || "";
      case "detailCodeNomenclature":
        return DETAIL_HEAD_NOMENCLATURE[item.detailHead] || item.schemeNomenclature || item.detailHead || "";
      case "objectCodeNomenclature":
        return OBJECT_HEAD_NOMENCLATURE[item.objectHead] || item.objectHead || "";
      case "schemeNomenclature":
        return item.schemeNomenclature || item.scheme || "";
      case "bePrev":
        return history?.fy1 || 0;
      case "expPrev":
        return history?.actualTillDate || 0;
      case "beCurr":
        return history?.currentYearBE || 0;
      case "allotCurr":
        return history?.currentYearBE || 0;
      case "expCutoff":
        return history?.actualTillDate || 0;
      case "proposedExp":
        return data.reviseEstimateCY || 0;
      case "totalRE":
        return totalRE;
      case "be1":
        return data.budgetEstimateNextYear || 0;
      case "be2":
        return data.forwardEstimateY2 || 0;
      case "be3":
        return data.forwardEstimateY3 || 0;
      case "remarks":
        return data.remarks || "";
      default:
        return "";
    }
  };
  const filteredItems = useMemo(() => {
    const result = items.filter((item) => {
      const est = estimations.find((e) => e.budgetLineItemId === item.id);
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || item.budgetHead?.toLowerCase().includes(query) || item.scheme.toLowerCase().includes(query) || item.objectHead.toLowerCase().includes(query) || item.srNo?.toLowerCase().includes(query) || item.schemeNomenclature?.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || est?.status === statusFilter;
      const matchesColumnFilters = Object.entries(columnFilters).every(([colKey, filterValue]) => {
        if (!filterValue) return true;
        const cellValue = getCellValue(item, colKey);
        return String(cellValue).toLowerCase().includes(filterValue.toLowerCase());
      });
      return matchesSearch && matchesStatus && matchesColumnFilters;
    });
    return result;
  }, [items, estimations, searchQuery, statusFilter, columnFilters]);
  const returnedCount = estimations.filter((est) => est.status === "returned").length;
  const completedCount = markedFilled.size;
  const pendingCount = items.length - completedCount;
  const handleSaveAll = () => {
    const itemsWithData = Object.keys(formData).filter(
      (id) => formData[id].reviseEstimateCY > 0 || formData[id].budgetEstimateNextYear > 0
    );
    itemsWithData.forEach((id) => {
      setSavedItems((prev) => new Set(prev).add(id));
    });
    toast.success(`${itemsWithData.length} items saved successfully`);
  };
  const handleSubmitAll = () => {
    if (role === "creator" && !canSubmitAllSchemes) {
      toast.error("Cannot submit yet", {
        description: submitBlockReason || "Complete all assigned schemes before submitting."
      });
      return;
    }
    const itemsWithData = items.filter((item) => {
      const d = getItemFormData(item.id);
      return d.reviseEstimateCY > 0 && d.budgetEstimateNextYear > 0;
    });
    const submitResult = onBatchSubmit?.();
    if (submitResult === false) return;
    itemsWithData.forEach((item) => {
      setSubmittedItems((prev) => new Set(prev).add(item.id));
    });
    toast.success(`${itemsWithData.length} items submitted for verification`);
  };
  const columns = [
    { key: "srNo", label: "Sr. No", width: "w-12 min-w-[3rem] max-w-[3rem]", sticky: true },
    { key: "budgetHead", label: "Budget Head", width: "w-64 min-w-[16rem] max-w-[16rem]", sticky: true },
    { key: "detailCodeNomenclature", label: "Detail Head Nomenclature", width: "w-44 min-w-[11rem] max-w-[11rem]", sticky: true },
    // Budget head breakdown columns (hidden by default)
    { key: "demandNo", label: "Demand No.", width: "w-16" },
    { key: "majorHead", label: "Major Head", width: "w-16" },
    { key: "subMajorHead", label: "Sub-Major", width: "w-16" },
    { key: "minorHead", label: "Minor Head", width: "w-16" },
    { key: "segmentHead", label: "Segment", width: "w-16" },
    { key: "ddoCode", label: "DDO Code", width: "w-24" },
    { key: "chargedOrVoted", label: "C/V", width: "w-14" },
    { key: "objectHead", label: "Object", width: "w-16" },
    { key: "detailHead", label: "Detail", width: "w-16" },
    { key: "objectCodeNomenclature", label: "Object Head Nomenclature", width: "w-44" },
    { key: "schemeNomenclature", label: "Scheme Name", width: "w-40" },
    { key: "trend", label: "Trend", width: "w-16 min-w-[4rem]" },
    { key: "bePrev", label: `BE
(${FY.prev})
(in ₹'000)`, width: "w-32 min-w-[8rem]", numeric: true },
    { key: "expPrev", label: `Exp.
(${FY.prev})
(in ₹'000)`, width: "w-32 min-w-[8rem]", numeric: true },
    { key: "beCurr", label: `BE
(${FY.curr})
(in ₹'000)`, width: "w-32 min-w-[8rem]", numeric: true },
    { key: "allotCurr", label: `Allot.
(${FY.curr})
(in ₹'000)`, width: "w-32 min-w-[8rem]", numeric: true },
    { key: "expCutoff", label: `Exp. Cutoff
(in ₹'000)`, width: "w-32 min-w-[8rem]", numeric: true },
    { key: "proposedExp", label: `Proposed
Exp.*
(in ₹'000)`, width: "w-36 min-w-[9rem]", editable: true, numeric: true },
    { key: "totalRE", label: `Total RE
(in ₹'000)`, width: "w-32 min-w-[8rem]", numeric: true },
    { key: "reOverBE", label: "% RE/BE", width: "w-24" },
    { key: "be1", label: `BE1
(${FY.next})*
(in ₹'000)`, width: "w-36 min-w-[9rem]", editable: true, numeric: true },
    { key: "be1OverBE", label: "% BE1/BE", width: "w-24" },
    { key: "be2", label: `BE2
(${FY.nextPlus1})
(in ₹'000)`, width: "w-36 min-w-[9rem]", editable: true, numeric: true },
    { key: "be3", label: `BE3
(${FY.nextPlus2})
(in ₹'000)`, width: "w-36 min-w-[9rem]", editable: true, numeric: true },
    { key: "remarks", label: "DDO Remarks", width: "w-48", editable: true },
    { key: "markFilled", label: "Status", width: "w-24 min-w-[6rem]" }
  ];
  const handleColorChange = (columnKey, color) => {
    setColumnColors((prev) => ({ ...prev, [columnKey]: color }));
    setShowColorPicker(null);
  };
  const handleColumnFilter = (columnKey, value) => {
    setColumnFilters((prev) => ({ ...prev, [columnKey]: value }));
  };
  const clearColumnFilter = (columnKey) => {
    setColumnFilters((prev) => {
      const newFilters = { ...prev };
      delete newFilters[columnKey];
      return newFilters;
    });
    setActiveFilterColumn(null);
  };
  const toggleColumn = (key) => {
    setVisibleColumns((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(key)) {
        const col = columns.find((c) => c.key === key);
        if (col?.sticky) {
          toast.error("Cannot hide sticky columns");
          return prev;
        }
        newSet.delete(key);
      } else {
        newSet.add(key);
      }
      return newSet;
    });
  };
  const selectAllColumns = () => {
    setVisibleColumns(new Set(columns.map((c) => c.key)));
  };
  const deselectNonEssential = () => {
    setVisibleColumns(new Set(columns.filter((c) => c.sticky || c.editable).map((c) => c.key)));
  };
  const displayColumns = columns.filter((col) => visibleColumns.has(col.key));
  const handleBreakupSave = (items2, total) => {
    if (activeBreakupLine) {
      setBreakupData((prev) => ({
        ...prev,
        [activeBreakupLine.id]: items2
      }));
      updateFormData(activeBreakupLine.id, "budgetEstimateNextYear", total);
    }
  };
  return <div className="h-screen flex flex-col bg-slate-50">
            {workspaceError ? <div className="mx-[40px] mt-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                    {workspaceError}
                </div> : null}
            {
    /* Breakup Modal */
  }
            {activeBreakupLine && <BreakupModal
    budgetLine={activeBreakupLine}
    isOpen={breakupModalOpen}
    onOpenChange={setBreakupModalOpen}
    onSave={handleBreakupSave}
    initialData={breakupData[activeBreakupLine.id]}
    isReadOnly={submittedItems.has(activeBreakupLine.id)}
  />}

            {
    /* Fixed Header Section */
  }
            <header className="flex-shrink-0 bg-slate-50 px-[40px] pt-4">
                <div className="w-full">
                    {
    /* Page Title */
  }
                    <div className="flex items-center justify-between mb-5">
                        <div className="flex items-center gap-3">
                            <div className="h-16 w-16 -ml-2 mix-blend-multiply flex items-center justify-center">
                                <DotLottiePlayer
    src="/gif/budgetestimation.lottie"
    loop
    autoplay
    style={{ width: "100%", height: "100%" }}
  />
                            </div>
                            <div>
                                <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Budget Expenditure Estimation</h1>
                                <p className="text-sm text-slate-500 font-medium">Review and allocate budget estimates for your assigned schemes</p>
                            </div>
                        </div>
                        
                        <div className="text-right">
                            <div className="inline-flex items-center gap-2 bg-indigo-50 px-3 py-1.5 rounded-lg border border-indigo-100">
                                <div className="h-2 w-2 rounded-full bg-indigo-500 animate-pulse" />
                                <span className="text-sm font-bold text-indigo-700">Financial Year {FY.curr}</span>
                            </div>
                        </div>
                    </div>

                    {
    /* === Scheme Selector === */
  }
                    {schemes && schemes.length > 0 && <SchemeSelector
    schemes={schemes}
    selectedScheme={selectedScheme ?? null}
    filledSchemes={filledSchemes ?? /* @__PURE__ */ new Set()}
    onSchemeSelect={onSchemeSelect ?? (() => {
    })}
  />}

                    {
    /* Summary Strip */
  }
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-3 mb-3">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-6">
                                {
    /* Pending Card */
  }
                                {
    /* Total Budget Line Card */
  }
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-blue-100 flex items-center justify-center">
                                        <Layers className="text-blue-600" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Total Budget Line</p>
                                        <p className="text-xl font-bold text-slate-900">{items.length}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                {
    /* Completed Card */
  }
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                        <CheckCircle2 className="text-emerald-600" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Completed</p>
                                        <p className="text-xl font-bold text-slate-900">{completedCount}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                {
    /* Pending Card */
  }
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                        <Clock className="text-amber-600" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Pending</p>
                                        <p className="text-xl font-bold text-slate-900">{items.length - completedCount}</p>
                                    </div>
                                </div>
                            </div>

                            {
    /* View Toggle + Back Button */
  }
                            <div className="flex items-center gap-3">
                                {viewToggle}
                                <Button
    variant="outline"
    size="sm"
    className="gap-2"
    onClick={() => navigate(-1)}
  >
                                    <ArrowLeft size={16} /> Back
                                </Button>
                            </div>
                        </div>
                    </div>

                    {
    /* Search & Filter Row */
  }
                    <div className="flex items-center gap-3 pb-3">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <Input
    placeholder="Search by scheme, budget head, serial number..."
    className="pl-9 h-10 bg-white border-slate-200 rounded-lg text-sm"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-auto h-10 px-3 bg-white border-slate-200 rounded-lg gap-2">
                                <Filter size={14} className="text-slate-500" />
                                <span className="text-slate-700 text-sm">Filter</span>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="draft">Drafts</SelectItem>
                                <SelectItem value="under_verification">Under Review</SelectItem>
                                <SelectItem value="approved">Approved</SelectItem>
                            </SelectContent>
                        </Select>

                        {
    /* Column Visibility Dropdown */
  }
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="outline" size="sm" className="gap-2 h-10">
                                    <Columns size={14} />
                                    <span>Columns</span>
                                    <span className="bg-blue-100 text-blue-700 text-xs px-1.5 py-0.5 rounded-full font-medium">
                                        {visibleColumns.size}/{columns.length}
                                    </span>
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-72 p-3" align="end">
                                <div className="space-y-3">
                                    <div className="flex items-center justify-between">
                                        <h4 className="font-semibold text-sm text-slate-900">Toggle Columns</h4>
                                        <div className="flex gap-1">
                                            <Button
    variant="ghost"
    size="sm"
    className="h-7 text-xs px-2"
    onClick={selectAllColumns}
  >
                                                <Eye size={12} className="mr-1" /> All
                                            </Button>
                                            <Button
    variant="ghost"
    size="sm"
    className="h-7 text-xs px-2"
    onClick={deselectNonEssential}
  >
                                                <EyeOff size={12} className="mr-1" /> Essential
                                            </Button>
                                        </div>
                                    </div>
                                    <div className="border-t border-slate-100 pt-2 max-h-64 overflow-y-auto space-y-1">
                                        {columns.map((col) => <label
    key={col.key}
    className={cn(
      "flex items-center gap-2 p-2 rounded-lg cursor-pointer hover:bg-slate-50 transition-colors",
      col.sticky && "bg-blue-50"
    )}
  >
                                                <Checkbox
    checked={visibleColumns.has(col.key)}
    onCheckedChange={() => toggleColumn(col.key)}
    disabled={col.sticky}
  />
                                                <span className={cn(
    "text-sm flex-1",
    col.sticky ? "text-blue-700 font-medium" : "text-slate-700"
  )}>
                                                    {col.label}
                                                </span>
                                                {col.sticky && <span className="text-xs text-blue-500 bg-blue-100 px-1.5 py-0.5 rounded">Fixed</span>}
                                                {col.editable && <span className="text-xs text-emerald-600 bg-emerald-100 px-1.5 py-0.5 rounded">Input</span>}
                                            </label>)}
                                    </div>
                                </div>
                            </PopoverContent>
                        </Popover>

                        <div className="flex-1" />

                        {
    /* Import/Export Buttons */
  }
                        <Button
    variant="outline"
    size="sm"
    className="gap-2 h-10"
    onClick={() => toast.info("Import feature coming soon!")}
  >
                            <Upload size={14} /> Import
                        </Button>
                        <Button
    variant="outline"
    size="sm"
    className="gap-2 h-10"
    onClick={() => toast.info("Export feature coming soon!")}
  >
                            <Download size={14} /> Export
                        </Button>

                        <Button
    variant="outline"
    size="sm"
    className="gap-2 h-10"
    onClick={handleSaveAll}
  >
                            <Save size={14} /> Save All
                        </Button>
                    </div>
                </div>
            </header>

            {
    /* Scrollable Table Container */
  }
            <main className="flex-1 flex flex-col overflow-hidden px-[40px] pb-4">
                {
    /* Show prompt to select scheme if none selected */
  }
                {isLoadingWorkspace && selectedScheme ? <div className="flex-1 flex items-center justify-center bg-white rounded-lg border border-slate-200 shadow-sm">
                        <div className="text-center text-slate-600 py-16">
                            <div className="h-10 w-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                            <p className="font-medium">Loading budget lines…</p>
                        </div>
                    </div> : schemes && schemes.length > 0 && !selectedScheme ? <div className="flex-1 flex items-center justify-center bg-white rounded-lg border border-slate-200 shadow-sm">
                        <div className="text-center py-16 px-8">
                            <div className="h-20 w-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                                <FileSpreadsheet className="text-blue-600" size={36} />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800 mb-2">Select a Scheme to Begin</h3>
                            <p className="text-sm text-slate-500 max-w-md mx-auto">
                                You have 
                                <button
    className="font-semibold text-blue-700 hover:text-blue-800 hover:underline mx-1 transition-all"
    onClick={() => {
      const triggerEl = document.querySelector("[data-scheme-selector-trigger]");
      if (triggerEl) triggerEl.click();
    }}
  >
                                    {schemes.length} schemes
                                </button> 
                                assigned.
                                Please select a scheme from the panel above to view and fill its details.
                            </p>
                        </div>
                    </div> : <div className="bg-white rounded-xl shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] border border-slate-200 flex flex-col overflow-hidden flex-1">
                    {
    /* Single scrollable container for entire table including footer */
  }
                    <style dangerouslySetInnerHTML={{ __html: `
                        @import url('https://fonts.googleapis.com/css2?family=Noto+Sans:wght@400;500;600;700&display=swap');
                        .noto-sans { font-family: 'Noto Sans', sans-serif; }
                    ` }} />
                    <div ref={tableContainerRef} className="flex-1 overflow-auto">
                        <table className="w-full text-sm border-collapse [&_th]:border-r [&_th]:border-slate-200 [&_td]:border-r [&_td]:border-slate-200 border-x border-slate-200 noto-sans bg-white">
                            {
    /* Sticky Header */
  }
                            <thead className="sticky top-0 z-20 shadow-sm border-b-2 border-slate-300">
                                <tr>
                                    {displayColumns.map((col, idx) => {
    const isFirstSticky = col.key === "srNo";
    const isSecondSticky = col.key === "budgetHead";
    const isThirdSticky = col.key === "detailCodeNomenclature";
    const hasFilter = columnFilters[col.key];
    const columnColor = columnColors[col.key] || "";
    return <th
      key={col.key}
      className={cn(
        "px-3 py-3 text-left text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-r border-slate-300 align-top",
        col.width,
        isFirstSticky && "sticky left-0 z-30 bg-slate-100 shadow-[inset_-1px_0_0_0_#cbd5e1]",
        isSecondSticky && "sticky left-12 z-30 bg-slate-100 shadow-[inset_-1px_0_0_0_#cbd5e1]",
        isThirdSticky && "sticky left-[19rem] z-30 bg-slate-100 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]",
        col.editable && "bg-[#EFF6FF]",
        columnColor && columnColor.replace("bg-", "bg-").replace("-50", "-100") + " border-r border-slate-200",
        !isFirstSticky && !isSecondSticky && !isThirdSticky && !col.editable && !columnColor && "bg-slate-50 border-r border-slate-200"
      )}
    >
                                                <div className="flex flex-col gap-2 w-full">
                                                    {
      /* Header Label with Filter & Color Actions */
    }
                                                    <div className="flex items-start gap-1 w-full min-h-[3.5rem]">
                                                        <span className="whitespace-pre-line break-words w-full leading-[1.35] text-slate-900" title={col.label}>{col.label}</span>
                                                        <div className="flex items-center gap-0.5 ml-auto flex-shrink-0">
                                                            {
      /* Filter Button */
    }
                                                            <button
      onClick={() => setActiveFilterColumn(activeFilterColumn === col.key ? null : col.key)}
      className={cn(
        "p-0.5 rounded hover:bg-slate-200 transition-colors",
        hasFilter && "text-indigo-600 bg-indigo-50"
      )}
      title="Filter column"
    >
                                                                <Filter size={12} className={hasFilter ? "text-indigo-600" : "text-indigo-400 hover:text-indigo-600"} />
                                                            </button>
                                                            {
      /* Color Button */
    }
                                                            <button
      onClick={() => setShowColorPicker(showColorPicker === col.key ? null : col.key)}
      className={cn(
        "p-0.5 rounded hover:bg-slate-200 transition-colors",
        columnColor && "text-pink-600 bg-pink-50"
      )}
      title="Color column"
    >
                                                                <Palette size={12} className={columnColor ? "text-pink-600" : "text-pink-400 hover:text-pink-600"} />
                                                            </button>
                                                        </div>
                                                    </div>

                                                    {
      /* Filter Input */
    }
                                                    {activeFilterColumn === col.key && <div className="flex items-center gap-1">
                                                            <Input
      type="text"
      value={columnFilters[col.key] || ""}
      onChange={(e) => handleColumnFilter(col.key, e.target.value)}
      placeholder="Filter..."
      className="h-6 text-xs bg-white"
      autoFocus
    />
                                                            {columnFilters[col.key] && <button
      onClick={() => clearColumnFilter(col.key)}
      className="p-0.5 rounded hover:bg-red-100 text-red-500"
    >
                                                                    <X size={12} />
                                                                </button>}
                                                        </div>}

                                                    {
      /* Color Picker */
    }
                                                    {showColorPicker === col.key && <div className="flex flex-wrap gap-1 p-1 bg-white rounded shadow-lg border">
                                                            {colorOptions.map((color) => <button
      key={color.name}
      onClick={() => handleColorChange(col.key, color.value)}
      className={cn(
        "w-5 h-5 rounded border-2 transition-all",
        color.value || "bg-white",
        columnColor === color.value ? "border-blue-500 ring-1 ring-blue-300" : "border-slate-200 hover:border-slate-400"
      )}
      title={color.name}
    />)}
                                                        </div>}
                                                </div>
                                            </th>;
  })}
                                </tr>
                            </thead>

                            {
    /* Table Body */
  }
                            <tbody>
                                {filteredItems.map((item, rowIdx) => {
    const data = getItemFormData(item.id);
    const history = getHistory(item.id);
    const isSubmitted = submittedItems.has(item.id);
    const isSaved = savedItems.has(item.id);
    const totalRE = (history?.actualTillDate || 0) + (data.reviseEstimateCY || 0);
    const reOverBE = history?.fy1 && history.fy1 > 0 ? ((totalRE - history.fy1) / history.fy1 * 100).toFixed(1) : null;
    const be1OverBE = history?.currentYearBE && history.currentYearBE > 0 && data.budgetEstimateNextYear ? ((data.budgetEstimateNextYear - history.currentYearBE) / history.currentYearBE * 100).toFixed(1) : null;
    const est = estimations.find((e) => e.budgetLineItemId === item.id);
    const getStickyBgColor = () => {
      if (isSubmitted) return "bg-green-50";
      if (isSaved) return "bg-blue-50";
      return rowIdx % 2 === 0 ? "bg-white" : "bg-slate-50";
    };
    const stickyBg = getStickyBgColor();
    const renderCell = (colKey) => {
      switch (colKey) {
        case "srNo":
          return <td key={colKey} className={cn("px-2 py-2 w-12 min-w-[3rem] max-w-[3rem] sticky left-0 z-10 font-bold text-blue-600 text-center shadow-[inset_-1px_0_0_0_#cbd5e1]", stickyBg)}>{item.srNo}</td>;
        case "budgetHead":
          return <td key={colKey} className={cn("px-2 py-2 w-64 min-w-[16rem] max-w-[16rem] sticky left-12 z-10 shadow-[inset_-1px_0_0_0_#cbd5e1]", stickyBg)}><code className="text-sm font-numeric font-semibold text-slate-900">{item.budgetHead}</code></td>;
        case "detailCodeNomenclature":
          return <td key={colKey} className={cn("px-2 py-2 w-44 min-w-[11rem] max-w-[11rem] sticky left-[19rem] z-10 text-sm font-medium text-slate-700 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]", stickyBg)}><div className="whitespace-normal break-words" title={DETAIL_HEAD_NOMENCLATURE[item.detailHead] || item.schemeNomenclature || item.detailHead}>{DETAIL_HEAD_NOMENCLATURE[item.detailHead] || item.schemeNomenclature || item.detailHead}</div></td>;
        case "objectCodeNomenclature":
          return <td key={colKey} className={cn("px-2 py-2 text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{OBJECT_HEAD_NOMENCLATURE[item.objectHead] || item.objectHead}</td>;
        // Budget head component columns
        case "demandNo":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.demandNo}</td>;
        case "majorHead":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.majorHead}</td>;
        case "subMajorHead":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.subMajorHead}</td>;
        case "minorHead":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.minorHead}</td>;
        case "segmentHead":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.segmentHead}</td>;
        case "ddoCode":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.ddoCode}</td>;
        case "chargedOrVoted":
          return <td key={colKey} className={cn("px-2 py-2 text-center text-sm font-medium border-r border-slate-200", columnColors[colKey], item.chargedOrVoted === "Charged" ? "text-amber-600" : "text-blue-600")}>{item.chargedOrVoted === "Charged" ? "C" : "V"}</td>;
        case "objectHead":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.objectHead}</td>;
        case "detailHead":
          return <td key={colKey} className={cn("px-2 py-2 text-center font-mono text-sm font-medium text-slate-700 border-r border-slate-200", columnColors[colKey])}>{item.detailHead}</td>;
        case "schemeNomenclature":
          return <td key={colKey} className={cn("px-2 py-2 text-sm text-slate-700 font-medium max-w-[160px] border-r border-slate-200", columnColors[colKey])} title={item.schemeNomenclature || item.scheme}><div className="whitespace-normal break-words">{item.schemeNomenclature || item.scheme}</div></td>;
        case "trend":
          return <td key={colKey} className={cn("px-2 py-2 text-center border-r border-slate-200", columnColors[colKey])}><div className="flex items-center justify-center -ml-2"><TrendAnalysisPopup budgetLine={item} history={history} /></div></td>;
        case "bePrev":
          return <td key={colKey} className={cn("px-2 py-2 text-right text-sm font-numeric text-slate-700 border-r border-slate-200", columnColors[colKey])}>{formatCurrency((history?.fy1 || 0) / 1e3)}</td>;
        case "expPrev":
          return <td key={colKey} className={cn("px-2 py-2 text-right text-sm font-numeric text-slate-700 border-r border-slate-200", columnColors[colKey])}>{formatCurrency((history?.actualTillDate || 0) / 1e3)}</td>;
        case "beCurr":
          return <td key={colKey} className={cn("px-2 py-2 text-right text-sm font-numeric text-slate-700 border-r border-slate-200", columnColors[colKey])}>{formatCurrency((history?.currentYearBE || 0) / 1e3)}</td>;
        case "allotCurr":
          return <td key={colKey} className={cn("px-2 py-2 text-right text-sm font-numeric text-slate-700 border-r border-slate-200", columnColors[colKey])}>{formatCurrency((history?.currentYearBE || 0) / 1e3)}</td>;
        case "expCutoff":
          return <td key={colKey} className={cn("px-2 py-2 text-right text-sm font-numeric text-slate-700 border-r border-slate-200", columnColors[colKey])}>{formatCurrency((history?.actualTillDate || 0) / 1e3)}</td>;
        case "proposedExp":
          return <td key={colKey} className="px-1 py-1 bg-blue-50/50 relative border-r border-slate-200">
                                                    <Input type="number" value={data.reviseEstimateCY ? data.reviseEstimateCY / 1e3 : ""} onChange={(e) => updateFormData(item.id, "reviseEstimateCY", (parseFloat(e.target.value) || 0) * 1e3)} disabled={isSubmitted} className="h-8 text-sm font-numeric border-blue-200 focus:border-blue-400 bg-white text-right" placeholder="0" />
                                                </td>;
        case "totalRE":
          return <td key={colKey} className={cn("px-2 py-2 text-right text-sm font-numeric font-semibold text-slate-900 border-r border-slate-200", columnColors[colKey])}>{formatCurrency(totalRE / 1e3)}</td>;
        case "reOverBE":
          return <td key={colKey} className={cn("px-2 py-2 text-right font-numeric text-sm border-r border-slate-200", reOverBE && parseFloat(reOverBE) < 0 ? "text-red-600" : "text-slate-600")}>{reOverBE ? `${reOverBE}%` : "—"}</td>;
        case "be1":
          if (requiresBreakup(item.objectHead, item.detailHead)) {
            return <td key={colKey} className="px-1 py-1 bg-teal-50/50 border-r border-slate-200">
                                                            <div
              onClick={() => !isSubmitted && (() => {
                setActiveBreakupLine(item);
                setBreakupModalOpen(true);
              })()}
              className={cn(
                "h-8 px-2 text-sm font-numeric border-2 border-dashed rounded flex items-center justify-end cursor-pointer transition-all gap-1",
                isSubmitted ? "bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed" : "bg-white border-teal-400 text-teal-700 hover:border-teal-500 hover:bg-teal-50"
              )}
            >
                                                                {data.budgetEstimateNextYear > 0 ? formatCurrency(data.budgetEstimateNextYear / 1e3) : <><Layers size={14} className="text-teal-500" /> Add</>}
                                                            </div>
                                                        </td>;
          }
          return <td key={colKey} className="px-1 py-1 bg-blue-50/50 border-r border-slate-200"><Input type="number" value={data.budgetEstimateNextYear ? data.budgetEstimateNextYear / 1e3 : ""} onChange={(e) => updateFormData(item.id, "budgetEstimateNextYear", (parseFloat(e.target.value) || 0) * 1e3)} disabled={isSubmitted} className="h-8 text-sm font-numeric border-blue-200 focus:border-blue-400 bg-white text-right" placeholder="0" /></td>;
        case "be1OverBE":
          return <td key={colKey} className={cn("px-2 py-2 text-right font-numeric text-sm border-r border-slate-200", be1OverBE && parseFloat(be1OverBE) < 0 ? "text-red-600" : "text-slate-600")}>{be1OverBE ? `${be1OverBE}%` : "—"}</td>;
        case "be2":
          return <td key={colKey} className="px-1 py-1 bg-blue-50/50 border-r border-slate-200"><Input type="number" value={data.forwardEstimateY2 ? data.forwardEstimateY2 / 1e3 : ""} onChange={(e) => updateFormData(item.id, "forwardEstimateY2", (parseFloat(e.target.value) || 0) * 1e3)} disabled={isSubmitted} className="h-8 text-sm font-numeric border-blue-200 focus:border-blue-400 bg-white text-right" placeholder="0" /></td>;
        case "be3":
          return <td key={colKey} className="px-1 py-1 bg-blue-50/50 border-r border-slate-200"><Input type="number" value={data.forwardEstimateY3 ? data.forwardEstimateY3 / 1e3 : ""} onChange={(e) => updateFormData(item.id, "forwardEstimateY3", (parseFloat(e.target.value) || 0) * 1e3)} disabled={isSubmitted} className="h-8 text-sm font-numeric border-blue-200 focus:border-blue-400 bg-white text-right" placeholder="0" /></td>;
        case "remarks":
          return <td key={colKey} className="px-1 py-1 bg-blue-50/50 border-r border-slate-200"><Input type="text" value={data.remarks || ""} onChange={(e) => updateFormData(item.id, "remarks", e.target.value)} disabled={isSubmitted} className="h-8 text-sm border-blue-200 focus:border-blue-400 bg-white" placeholder="Remarks..." /></td>;
        case "markFilled": {
          const isFilled = markedFilled.has(item.id);
          return <td key={colKey} className="px-2 py-1 text-center border-r border-slate-200">
                                                        <button
            onClick={() => {
              setMarkedFilled((prev) => {
                const next = new Set(prev);
                if (next.has(item.id)) {
                  next.delete(item.id);
                } else {
                  next.add(item.id);
                }
                return next;
              });
            }}
            className={cn(
              "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold transition-all duration-200 border",
              isFilled ? "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100 shadow-sm" : "bg-slate-50 text-slate-500 border-slate-200 hover:bg-amber-50 hover:text-amber-600 hover:border-amber-200"
            )}
            title={isFilled ? "Click to mark as unfilled" : "Click to mark as filled"}
          >
                                                            {isFilled ? <><CircleCheck size={14} className="text-emerald-600" /> Done</> : <><Circle size={14} className="text-slate-400" /> Pending</>}
                                                        </button>
                                                    </td>;
        }
        default:
          return null;
      }
    };
    return <tr
      key={item.id}
      className={cn(
        "border-b border-slate-100 hover:bg-slate-50 transition-colors",
        rowIdx % 2 === 0 ? "bg-white" : "bg-slate-50/50",
        isSubmitted && "bg-green-50/50",
        isSaved && !isSubmitted && "bg-blue-50/30"
      )}
    >
                                            {displayColumns.map((col) => renderCell(col.key))}
                                        </tr>;
  })}
                            </tbody>

                            {
    /* Summation Footer - sticky at bottom */
  }
                            <tfoot className="bg-slate-100 sticky bottom-0 z-20 border-t-2 border-slate-300">
                                <tr>
                                    {displayColumns.map((col, idx) => {
    const isFirstSticky = col.key === "srNo";
    const isSecondSticky = col.key === "budgetHead";
    const isThirdSticky = col.key === "detailCodeNomenclature";
    const columnColor = columnColors[col.key] || "";
    let sum = 0;
    const isNumeric = columns.find((c) => c.key === col.key)?.numeric;
    if (isNumeric) {
      filteredItems.forEach((item) => {
        const val = getCellValue(item, col.key);
        if (typeof val === "number") {
          sum += val;
        }
      });
    }
    return <td
      key={col.key}
      className={cn(
        "px-2 py-3 text-xs font-bold text-slate-800 bg-slate-100 border-r border-slate-200",
        isFirstSticky && "sticky left-0 z-30 shadow-[inset_-1px_0_0_0_#cbd5e1]",
        isSecondSticky && "sticky left-12 z-30 shadow-[inset_-1px_0_0_0_#cbd5e1]",
        isThirdSticky && "sticky left-[19rem] z-30 shadow-[inset_-1px_0_0_0_#cbd5e1,2px_0_5px_-2px_rgba(0,0,0,0.05)]",
        isNumeric && "text-right font-numeric",
        columnColor && columnColor.replace("-50", "-100")
      )}
    >
                                                {col.key === "srNo" ? <span className="text-slate-600">Σ</span> : col.key === "budgetHead" ? <span className="text-slate-600">{filteredItems.length} items</span> : isNumeric ? <span className="text-slate-900">{formatCurrency(sum / 1e3)}</span> : null}
                                            </td>;
  })}
                                </tr>
                            </tfoot>
                        </table>

                        {
    /* Empty State */
  }
                        {filteredItems.length === 0 && <div className="text-center py-12 text-slate-500">
                                <p className="text-lg font-medium">No budget lines found</p>
                                <p className="text-sm">Try adjusting your search or filter criteria</p>
                            </div>}
                    </div>
                </div>}
            </main>

            {
    /* Footer for Creator role */
  }
            {role === "creator" && <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="max-w-full mx-auto flex items-center justify-between">
                        <div className="text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">{submittedItems.size}</span>
                            <span className="text-slate-400"> / </span>
                            <span>{items.length}</span>
                            <span className="ml-1">budget lines filled</span>
                        </div>
                        <Button
    size="sm"
    className="gap-2 h-10 bg-blue-600 hover:bg-blue-700"
    onClick={handleSubmitAll}
    disabled={!canSubmitAllSchemes}
  >
                            <ArrowRight size={14} />
                            Submit All to Verifier
                        </Button>
                    </div>
                </footer>}

            {
    /* Footer for Verifier role */
  }
            {role === "verifier" && <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="max-w-full mx-auto flex items-center justify-between">
                        <div className="text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">{submittedItems.size}</span>
                            <span className="text-slate-400"> / </span>
                            <span>{items.length}</span>
                            <span className="ml-1">budget lines reviewed</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
    size="sm"
    variant="outline"
    className="gap-2 h-10 border-orange-300 text-orange-600 hover:bg-orange-50"
    onClick={() => toast.info("Return to Creator", { description: "Items will be returned for corrections" })}
  >
                                <RotateCcw size={14} />
                                Return to Creator
                            </Button>
                            <Button
    size="sm"
    className="gap-2 h-10 bg-blue-600 hover:bg-blue-700"
    onClick={handleSubmitAll}
  >
                                <ArrowRight size={14} />
                                Forward to Approver
                            </Button>
                        </div>
                    </div>
                </footer>}

            {
    /* Footer for Approver role */
  }
            {role === "approver" && <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="max-w-full mx-auto flex items-center justify-between">
                        <div className="text-sm text-slate-600">
                            <span className="font-semibold text-slate-900">{submittedItems.size}</span>
                            <span className="text-slate-400"> / </span>
                            <span>{items.length}</span>
                            <span className="ml-1">budget lines reviewed</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
    size="sm"
    variant="outline"
    className="gap-2 h-10 border-orange-300 text-orange-600 hover:bg-orange-50"
    onClick={() => toast.info("Return to Verifier", { description: "Items will be returned for corrections" })}
  >
                                <RotateCcw size={14} />
                                Return to Verifier
                            </Button>
                            <Button
    size="sm"
    className="gap-2 h-10 bg-emerald-600 hover:bg-emerald-700"
    onClick={handleSubmitAll}
  >
                                <CheckCircle2 size={14} />
                                Approve & Send to BCO
                            </Button>
                        </div>
                    </div>
                </footer>}
        </div>;
}
