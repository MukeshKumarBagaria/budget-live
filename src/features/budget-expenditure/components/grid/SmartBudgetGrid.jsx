import { useState, useMemo, useRef, useEffect } from "react";
import { Button } from "@/features/budget-expenditure/components/primitives/button";
import { Input } from "@/features/budget-expenditure/components/primitives/input";
import { Card, CardContent } from "@/features/budget-expenditure/components/primitives/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/features/budget-expenditure/components/primitives/select";
import { Textarea } from "@/features/budget-expenditure/components/primitives/textarea";
import { Label } from "@/features/budget-expenditure/components/primitives/label";
import {
  ArrowLeft,
  ArrowUp,
  Save,
  Send,
  Search,
  Filter,
  Clock,
  CheckCircle2,
  AlertCircle,
  Layers,
  Check,
  ChevronDown,
  ChevronUp,
  Target,
  FileText,
  AlertTriangle,
  History,
  RotateCcw,
  ArrowRight,
  Upload,
  FileSpreadsheet
} from "lucide-react";
import { SchemeSelector } from "./SchemeSelector";
import { formatCurrency, MOCK_HISTORICAL_DATA, getAuditTrailByBudgetLineId } from "@/features/budget-expenditure/data/mockData";
import { requiresBreakup } from "@/features/budget-expenditure/data/breakupConfig";
import { useNavigate } from "react-router-dom";
import { BreakupModal, BREAKUP_REQUIRED_HEADS } from "./BreakupModal";
import { TrendAnalysisPopup } from "./TrendAnalysisPopup";
const DotLottiePlayer = () => null;
import { AssetRequirementsModal } from "./AssetRequirementsModal";
import { AuditTrailModal } from "./AuditTrailModal";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
const OUTCOME_CATEGORIES = ["Development", "Non-Development", "Administrative"];
const SDG_GOALS = ["1 - No Poverty", "2 - Zero Hunger", "3 - Good Health", "4 - Quality Education", "5 - Gender Equality", "8 - Economic Growth"];
const SDG_TARGETS = ["1.1", "1.2", "2.1", "3.1", "4.1", "5.1", "8.1"];
const GENDER_TAGS = ["General", "Women Specific", "Gender Neutral"];
const GEOGRAPHY_TAGS = ["Urban", "Rural", "Semi-Urban", "Pan-India"];
export function SmartBudgetGrid({
  role,
  items,
  estimations,
  viewToggle,
  schemes,
  selectedScheme,
  filledSchemes,
  onSchemeSelect,
  onEstimationFieldChange,
  onSaveLineDraft,
  onBatchSubmit,
  canSubmitAllSchemes = true,
  submitBlockReason = "",
  isLoadingWorkspace = false,
  workspaceError = null,
}) {
  const navigate = useNavigate();
  const getCurrentFY = () => {
    const now = /* @__PURE__ */ new Date();
    const month = now.getMonth();
    const year = now.getFullYear();
    const fyStartYear = month < 3 ? year - 1 : year;
    return fyStartYear;
  };
  const currentFYStart = getCurrentFY();
  const FY = {
    prev: `${currentFYStart - 1}-${String(currentFYStart).slice(-2)}`,
    // e.g., 2024-25
    curr: `${currentFYStart}-${String(currentFYStart + 1).slice(-2)}`,
    // e.g., 2025-26
    next: `${currentFYStart + 1}-${String(currentFYStart + 2).slice(-2)}`,
    // e.g., 2026-27
    nextPlus1: `${currentFYStart + 2}-${String(currentFYStart + 3).slice(-2)}`,
    // e.g., 2027-28
    nextPlus2: `${currentFYStart + 3}-${String(currentFYStart + 4).slice(-2)}`
    // e.g., 2028-29
  };
  const [formData, setFormData] = useState({});
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [expandedItems, setExpandedItems] = useState(/* @__PURE__ */ new Set());
  const [collapsedCards, setCollapsedCards] = useState(/* @__PURE__ */ new Set());
  const [breakupModalOpen, setBreakupModalOpen] = useState(false);
  const [activeBreakupLine, setActiveBreakupLine] = useState(null);
  const [breakupData, setBreakupData] = useState({});
  const [savedItems, setSavedItems] = useState(/* @__PURE__ */ new Set());
  const [submittedItems, setSubmittedItems] = useState(/* @__PURE__ */ new Set());
  const [assetModalOpen, setAssetModalOpen] = useState(false);
  const [activeAssetLine, setActiveAssetLine] = useState(null);
  const [assetData, setAssetData] = useState({});
  const [auditModalOpen, setAuditModalOpen] = useState(false);
  const [activeAuditLine, setActiveAuditLine] = useState(null);
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [serialSearch, setSerialSearch] = useState("");
  const [groupedView, setGroupedView] = useState(false);
  const cardRefs = useRef({});
  const mainRef = useRef(null);

  useEffect(() => {
    setFormData({});
    setSavedItems(new Set());
    setSubmittedItems(new Set());
    setExpandedItems(new Set());
    setCollapsedCards(new Set());
  }, [selectedScheme]);

  const handleSerialChange = (value) => {
    const cleanValue = value.replace(/[^0-9]/g, "");
    setSerialSearch(cleanValue);
    if (cleanValue) {
      const targetItem = items.find((item) => item.srNo === cleanValue);
      if (targetItem && cardRefs.current[targetItem.id]) {
        cardRefs.current[targetItem.id]?.scrollIntoView({ behavior: "smooth", block: "center" });
        const card = cardRefs.current[targetItem.id];
        if (card) {
          card.style.boxShadow = "0 0 0 3px #3b82f6";
          card.style.transition = "box-shadow 0.3s ease";
          setTimeout(() => {
            card.style.boxShadow = "";
          }, 2e3);
        }
      }
    }
  };
  const handleScroll = (e) => {
    const scrollTop = e.currentTarget.scrollTop;
    setShowScrollTop(scrollTop > 200);
  };
  const scrollToTop = () => {
    mainRef.current?.scrollTo({ top: 0, behavior: "smooth" });
  };
  const validateBudgetLines = () => {
    const unfilled = [];
    items.forEach((item) => {
      if (submittedItems.has(item.id)) return;
      const data = getItemFormData(item.id);
      if (!data.reviseEstimateCY || !data.budgetEstimateNextYear) {
        unfilled.push(item.id);
      }
    });
    return unfilled;
  };
  const getFilledCount = () => {
    let count = 0;
    items.forEach((item) => {
      if (submittedItems.has(item.id)) {
        count++;
        return;
      }
      const data = getItemFormData(item.id);
      if (data.reviseEstimateCY && data.budgetEstimateNextYear) {
        count++;
      }
    });
    return count;
  };
  const handleBatchSubmit = () => {
    if (role === "creator" && !canSubmitAllSchemes) {
      toast.error("Cannot submit yet", {
        description: submitBlockReason || "Complete all assigned schemes before submitting."
      });
      return;
    }
    const unfilledIds = validateBudgetLines();
    if (unfilledIds.length > 0) {
      const firstUnfilledRef = cardRefs.current[unfilledIds[0]];
      if (firstUnfilledRef) {
        firstUnfilledRef.scrollIntoView({ behavior: "smooth", block: "center" });
        setExpandedItems((prev) => new Set(prev).add(unfilledIds[0]));
      }
      toast.error("Please fill all required fields", {
        description: `${unfilledIds.length} budget line(s) have missing data`
      });
      return;
    }
    const submitResult = onBatchSubmit?.();
    if (submitResult === false) return;
    const newSubmitted = new Set(submittedItems);
    items.forEach((item) => newSubmitted.add(item.id));
    setSubmittedItems(newSubmitted);
    const action = role === "creator" ? "Sent to Verifier" : role === "verifier" ? "Sent to Approver" : "Approved";
    toast.success(action, {
      description: `All ${items.length} budget lines submitted successfully`
    });
  };
  const getItemFormData = (itemId, prevFormSlice = formData) => {
    const est = estimations.find((e) => e.budgetLineItemId === itemId);
    const base = {
      reviseEstimateCY: est?.reviseEstimateCY || 0,
      budgetEstimateNextYear: est?.budgetEstimateNextYear || 0,
      forwardEstimateY2: est?.forwardEstimateY2 || 0,
      forwardEstimateY3: est?.forwardEstimateY3 || 0,
      creatorRemarks: est?.creatorRemarks || "",
      remarks: est?.remarks ?? "",
      outcomeCategory: est?.outcomeCategory || "",
      sdgGoal: est?.sdgGoal || "",
      sdgTarget: est?.sdgTarget || "",
      genderTag: est?.genderTag || "General",
      scstTag: est?.scstTag || false,
      geographyTag: est?.geographyTag || ""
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
    setSavedItems((prev) => {
      const next = new Set(prev);
      next.delete(itemId);
      return next;
    });
  };
  const toggleExpand = (itemId) => {
    setExpandedItems((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };
  const toggleCollapse = (itemId) => {
    setCollapsedCards((prev) => {
      const next = new Set(prev);
      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }
      return next;
    });
  };
  const collapseAllCards = () => {
    setCollapsedCards(new Set(items.map((item) => item.id)));
  };
  const expandAllCards = () => {
    setCollapsedCards(/* @__PURE__ */ new Set());
  };
  const handleBreakupClick = (item) => {
    setActiveBreakupLine(item);
    setBreakupModalOpen(true);
  };
  const handleBreakupSave = (items2, total) => {
    if (activeBreakupLine) {
      setBreakupData((prev) => ({
        ...prev,
        [activeBreakupLine.id]: items2
      }));
      updateFormData(activeBreakupLine.id, "budgetEstimateNextYear", total);
    }
  };
  const handleSaveItem = (id, scheme) => {
    setSavedItems((prev) => new Set(prev).add(id));
    onSaveLineDraft?.(id, getItemFormData(id));
    toast.success(`Draft Saved`, {
      description: scheme.substring(0, 50) + (scheme.length > 50 ? "..." : "")
    });
  };
  const handleSubmitItem = (id, scheme) => {
    setSubmittedItems((prev) => new Set(prev).add(id));
    const action = role === "creator" ? "Sent to Verifier" : role === "verifier" ? "Sent to Approver" : "Approved";
    toast.success(action, {
      description: scheme.substring(0, 50) + (scheme.length > 50 ? "..." : "")
    });
  };
  const handleAssetClick = (item) => {
    setActiveAssetLine(item);
    setAssetModalOpen(true);
  };
  const handleAssetSave = (assets) => {
    if (activeAssetLine) {
      setAssetData((prev) => ({
        ...prev,
        [activeAssetLine.id]: assets
      }));
      toast.success("Asset requirements saved", {
        description: `${assets.length} items added`
      });
    }
  };
  const handleAuditClick = (item) => {
    setActiveAuditLine(item);
    setAuditModalOpen(true);
  };
  const getStatusInfo = (status, itemId) => {
    if (submittedItems.has(itemId || "")) {
      return { label: "Submitted", color: "bg-emerald-500", icon: Check };
    }
    if (savedItems.has(itemId || "")) {
      return { label: "Saved", color: "bg-sky-500", icon: Save };
    }
    switch (status) {
      case "approved":
        return { label: "Approved", color: "bg-emerald-500", icon: CheckCircle2 };
      case "returned":
        return { label: "Returned", color: "bg-amber-500", icon: AlertCircle };
      case "under_verification":
        return { label: "Under Review", color: "bg-violet-500", icon: Clock };
      case "under_approval":
        return { label: "Under Approval", color: "bg-blue-500", icon: Clock };
      default:
        return { label: "Draft", color: "bg-slate-400", icon: FileText };
    }
  };
  const HighlightText = ({ text, highlight }) => {
    if (!highlight.trim()) {
      return <>{text}</>;
    }
    const regex = new RegExp(`(${highlight.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
    const parts = text.split(regex);
    return <>
                {parts.map(
      (part, i) => regex.test(part) ? <mark key={i} className="bg-yellow-300 text-slate-900 rounded px-0.5">
                            {part}
                        </mark> : <span key={i}>{part}</span>
    )}
            </>;
  };
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const est = estimations.find((e) => e.budgetLineItemId === item.id);
      const query = searchQuery.toLowerCase().trim();
      const matchesSearch = !query || item.budgetHead?.toLowerCase().includes(query) || item.scheme.toLowerCase().includes(query) || item.objectHead.toLowerCase().includes(query) || item.srNo?.toLowerCase().includes(query) || item.schemeNomenclature?.toLowerCase().includes(query);
      const matchesStatus = statusFilter === "all" || est?.status === statusFilter;
      return matchesSearch && matchesStatus;
    });
  }, [items, estimations, searchQuery, statusFilter]);
  const completedCount = savedItems.size + submittedItems.size;
  const returnedCount = estimations.filter((est) => est.status === "returned").length;
  const pendingCount = items.length - completedCount - returnedCount;
  const totalProposedRE = items.reduce((acc, item) => {
    const data = getItemFormData(item.id);
    return acc + (data.reviseEstimateCY || 0);
  }, 0);
  return <div className="h-screen flex flex-col bg-slate-50">
            {
    /* Fixed Header Section */
  }
            {workspaceError ? <div className="mx-[40px] mt-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">
                    {workspaceError}
                </div> : null}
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
                    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 mb-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-8">
                                <div className="flex items-center gap-3">
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Total Budget Line</p>
                                        <p className="text-xl font-bold text-slate-900">{items.length}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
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
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-xl bg-amber-100 flex items-center justify-center">
                                        <Clock className="text-amber-600" size={20} />
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500 uppercase font-medium">Pending</p>
                                        <p className="text-xl font-bold text-slate-900">{items.length - completedCount}</p>
                                    </div>
                                </div>
                                <div className="w-px h-10 bg-slate-200" />
                                {
    /* Progress Bar */
  }
                                <div className="flex-1 max-w-xs">
                                    <div className="flex items-center justify-between mb-1">
                                        <p className="text-xs text-slate-500 uppercase font-medium">Progress</p>
                                        <p className="text-sm font-semibold text-slate-700">{getFilledCount()}/{items.length}</p>
                                    </div>
                                    <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
                                        <div
    className="h-full bg-gradient-to-r from-blue-500 to-emerald-500 rounded-full transition-all duration-300"
    style={{ width: `${items.length > 0 ? getFilledCount() / items.length * 100 : 0}%` }}
  />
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
    className="gap-2"
    onClick={() => navigate(-1)}
  >
                                    <ArrowLeft size={16} /> Back
                                </Button>
                            </div>
                        </div>
                    </div>

                    {
    /* Search & Filter - Fixed */
  }
                    <div className="flex items-center gap-3 pb-4">
                        {
    /* Serial Number Quick Jump - Auto search on input */
  }
                        <Input
    type="text"
    placeholder="Sr. No."
    className="w-24 h-12 bg-white border-slate-200 rounded-lg text-center font-numeric font-semibold"
    value={serialSearch}
    onChange={(e) => handleSerialChange(e.target.value)}
  />
                        {
    /* Main Search Bar */
  }
                        <div className="relative flex-1">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                            <Input
    placeholder="Search by scheme or DDO code..."
    className="pl-11 h-12 bg-white border-slate-200 rounded-lg text-base"
    value={searchQuery}
    onChange={(e) => setSearchQuery(e.target.value)}
  />
                        </div>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="w-auto h-12 px-4 bg-white border-slate-200 rounded-lg gap-2">
                                <Filter size={16} className="text-slate-500" />
                                <span className="text-slate-700">Filter</span>
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                <SelectItem value="draft">Drafts</SelectItem>
                                <SelectItem value="under_verification">Under Review</SelectItem>
                                <SelectItem value="approved">Approved</SelectItem>
                                <SelectItem value="returned">Returned</SelectItem>
                            </SelectContent>
                        </Select>

                        {
    /* Grouped/Flat View Toggle */
  }
                        <Button
    variant={groupedView ? "default" : "outline"}
    size="sm"
    className={cn(
      "h-12 px-4 gap-2",
      groupedView ? "bg-blue-600 hover:bg-blue-700 text-white" : ""
    )}
    onClick={() => setGroupedView(!groupedView)}
    title="Toggle between grouped and flat layout"
  >
                            <Layers size={16} />
                            <span className="text-sm">{groupedView ? "Grouped" : "Flat"}</span>
                        </Button>

                        {
    /* Collapse/Expand All */
  }
                        <div className="flex items-center border rounded-lg overflow-hidden">
                            <Button
    variant="ghost"
    size="sm"
    className="h-12 px-3 rounded-none border-r text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    onClick={expandAllCards}
    title="Expand All Cards"
  >
                                <ChevronDown size={16} className="mr-1" />
                                <span className="text-sm">Expand All</span>
                            </Button>
                            <Button
    variant="ghost"
    size="sm"
    className="h-12 px-3 rounded-none text-slate-600 hover:text-slate-900 hover:bg-slate-100"
    onClick={collapseAllCards}
    title="Collapse All Cards"
  >
                                <ChevronUp size={16} className="mr-1" />
                                <span className="text-sm">Collapse All</span>
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {
    /* Scrollable Content */
  }
            <main
    ref={mainRef}
    onScroll={handleScroll}
    className="flex-1 overflow-y-auto px-[40px] pb-6 relative"
  >
                <div className="w-full">
                    {
    /* Show prompt to select scheme if none selected */
  }
                    {isLoadingWorkspace && selectedScheme ? <div className="flex items-center justify-center py-24 text-slate-600">
                            <div className="text-center">
                                <div className="h-10 w-10 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                                <p className="font-medium">Loading budget lines…</p>
                            </div>
                        </div> : schemes && schemes.length > 0 && !selectedScheme ? <div className="flex items-center justify-center py-24">
                            <div className="text-center px-8">
                                <div className="h-20 w-20 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-blue-100 to-indigo-100 flex items-center justify-center">
                                    <FileSpreadsheet className="text-blue-600" size={36} />
                                </div>
                                <h3 className="text-xl font-bold text-slate-800 mb-2">Select a Scheme to Begin</h3>
                                <p className="text-sm text-slate-500 max-w-md">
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
                        </div> : <>
                    {
    /* Budget Line Cards */
  }
                    <div className="space-y-4">
                        {activeBreakupLine && <BreakupModal
    budgetLine={activeBreakupLine}
    isOpen={breakupModalOpen}
    onOpenChange={setBreakupModalOpen}
    onSave={handleBreakupSave}
    initialData={breakupData[activeBreakupLine.id]}
    isReadOnly={false}
  />}

                        {activeAssetLine && <AssetRequirementsModal
    isOpen={assetModalOpen}
    onOpenChange={setAssetModalOpen}
    assets={assetData[activeAssetLine.id] || []}
    onSave={handleAssetSave}
    disabled={submittedItems.has(activeAssetLine.id)}
  />}

                        {activeAuditLine && <AuditTrailModal
    isOpen={auditModalOpen}
    onOpenChange={setAuditModalOpen}
    budgetLine={activeAuditLine}
    auditTrail={getAuditTrailByBudgetLineId(activeAuditLine.id)}
  />}

                        {filteredItems.map((item, index) => {
    const est = estimations.find((e) => e.budgetLineItemId === item.id);
    const history = MOCK_HISTORICAL_DATA.find((h) => h.budgetLineItemId === item.id);
    const data = getItemFormData(item.id);
    const isExpanded = expandedItems.has(item.id);
    const isCollapsed = collapsedCards.has(item.id);
    const statusInfo = getStatusInfo(est?.status, item.id);
    const isSubmitted = submittedItems.has(item.id);
    const needsBreakup = BREAKUP_REQUIRED_HEADS.some((head) => item.detailHead.includes(head.split("/")[1]));
    const deviation = data.budgetEstimateNextYear > 0 && data.reviseEstimateCY > 0 ? ((data.budgetEstimateNextYear - data.reviseEstimateCY) / data.reviseEstimateCY * 100).toFixed(1) : null;
    const exceedsCeiling = data.budgetEstimateNextYear > (item.ceilingLimit || 0);
    const isMissingRequired = !isSubmitted && (!data.reviseEstimateCY || !data.budgetEstimateNextYear);
    return <Card
      key={item.id}
      ref={(el) => {
        cardRefs.current[item.id] = el;
      }}
      className={cn(
        "bg-white shadow-sm overflow-hidden transition-all duration-300",
        "border hover:shadow-md border-slate-200",
        isMissingRequired && "border-l-4 border-l-amber-400"
      )}
    >
                                    <CardContent className="p-0">
                                        {
      /* Header - Clickable to toggle collapse */
    }
                                        <div
      className={cn(
        "px-5 py-4 cursor-pointer hover:bg-slate-50 transition-colors",
        !isCollapsed && "border-b border-slate-100"
      )}
      onClick={() => toggleCollapse(item.id)}
    >
                                            <div className="flex items-start justify-between gap-4">
                                                <div className="flex-1 min-w-0 flex items-center gap-3">
                                                    {
      /* Serial Number Badge - using item.srNo directly */
    }
                                                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-600 text-white text-sm font-bold flex items-center justify-center shadow-sm">
                                                        {item.srNo}
                                                    </span>
                                                    {
      /* Budget Line Code with Charged/Voted and Scheme - All on one line */
    }
                                                    <div className="flex items-center gap-3 flex-wrap">
                                                        <code className="text-lg font-bold font-numeric text-slate-900 tracking-wide">
                                                            <HighlightText text={item.budgetHead || ""} highlight={searchQuery} />
                                                        </code>
                                                        <span className={cn(
      "text-xs font-bold px-2 py-0.5 rounded",
      item.chargedOrVoted === "Charged" ? "bg-orange-100 text-orange-700" : "bg-slate-100 text-slate-600"
    )}>
                                                            {item.chargedOrVoted}
                                                        </span>
                                                        <span className="text-slate-300">|</span>
                                                        <h3 className="font-medium text-slate-900 text-base leading-snug truncate">
                                                            {item.scheme}
                                                        </h3>
                                                        {item.schemeNomenclature && <>
                                                                <span className="text-slate-300">|</span>
                                                                <span className="text-sm font-semibold text-slate-900 truncate max-w-[250px]">
                                                                    {item.schemeNomenclature}
                                                                </span>
                                                            </>}
                                                    </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    {
      /* Status indicators when collapsed */
    }
                                                    {isCollapsed && <div className="flex items-center gap-2">
                                                            {isSubmitted && <span className="text-xs px-2 py-1 rounded-full bg-green-100 text-green-700 font-medium">
                                                                    Submitted
                                                                </span>}
                                                            {savedItems.has(item.id) && !isSubmitted && <span className="text-xs px-2 py-1 rounded-full bg-blue-100 text-blue-700 font-medium">
                                                                    Saved
                                                                </span>}
                                                            {data.budgetEstimateNextYear > 0 && <span className="text-xs font-numeric text-slate-600">
                                                                    BE: {formatCurrency(data.budgetEstimateNextYear)}
                                                                </span>}
                                                        </div>}
                                                    <TrendAnalysisPopup budgetLine={item} history={history} />
                                                    <Button
      variant="ghost"
      size="sm"
      onClick={(e) => {
        e.stopPropagation();
        toggleCollapse(item.id);
      }}
      className="text-slate-500"
    >
                                                        {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                                                    </Button>
                                                </div>
                                            </div>
                                        </div>

                                        {
      /* Collapsible Content - only shown when not collapsed */
    }
                                        {!isCollapsed && <>
                                                {
      /* Main Estimation Grid */
    }
                                                <div className="px-5 py-4 bg-white">
                                                    {
      /* Toggle between Grouped and Flat layouts */
    }
                                                    {groupedView ? <>
                                                            {
      /* ===== GROUPED FIELDS BY FINANCIAL YEAR ===== */
    }

                                                            {
      /* Group 1: Previous Year Data (2024-25) - Slate */
    }
                                                            <div className="mb-3">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 bg-slate-100 px-2 py-0.5 rounded">FY {FY.prev}</span>
                                                                    <div className="flex-1 h-px bg-slate-200" />
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-lg border border-slate-200">
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">Budget Estimate</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">{formatCurrency(history?.fy1 || 0)}</p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-slate-600 uppercase tracking-wide leading-tight font-medium">Expenditure</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">{formatCurrency(history?.actualTillDate || 0)}</p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {
      /* Group 2: Current Year Data (2025-26) - Amber/Yellow */
    }
                                                            <div className="mb-3">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-amber-700 bg-amber-100 px-2 py-0.5 rounded">FY {FY.curr}</span>
                                                                    <div className="flex-1 h-px bg-amber-200" />
                                                                </div>
                                                                <div className="grid grid-cols-6 gap-3 p-3 bg-amber-50/50 rounded-lg border border-amber-200">
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-amber-700 uppercase tracking-wide leading-tight font-medium">Budget Estimate</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">{formatCurrency(history?.currentYearBE || 0)}</p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-amber-700 uppercase tracking-wide leading-tight font-medium">Allotment</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">{formatCurrency(history?.currentYearBE || 0)}</p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-amber-700 uppercase tracking-wide leading-tight font-medium">Reappropriation</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">₹0</p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-amber-700 uppercase tracking-wide leading-tight font-medium">Supplementary</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">₹0</p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-amber-700 uppercase tracking-wide leading-tight font-medium">Total BE</Label>
                                                                        <p className="text-sm font-bold text-slate-900 font-numeric mt-1">{formatCurrency(history?.currentYearBE || 0)}</p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-amber-700 uppercase tracking-wide leading-tight font-medium">Exp. Upto Cutoff</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric mt-1">{formatCurrency(history?.actualTillDate || 0)}</p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {
      /* Group 3: Revised Estimates - Blue (Inputs) */
    }
                                                            <div className="mb-3">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 bg-blue-100 px-2 py-0.5 rounded">Revised Estimates</span>
                                                                    <div className="flex-1 h-px bg-blue-200" />
                                                                </div>
                                                                <div className="grid grid-cols-3 gap-3 p-3 bg-blue-50/50 rounded-lg border border-blue-200">
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">Proposed Exp. (Rem. Months) *</Label>
                                                                        <Input
      type="number"
      value={data.reviseEstimateCY || ""}
      onChange={(e) => updateFormData(item.id, "reviseEstimateCY", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-white mt-1"
    />
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-blue-700 uppercase tracking-wide leading-tight font-medium">Total Revised Estimate (RE)</Label>
                                                                        <p className="text-sm font-bold text-slate-900 font-numeric h-8 flex items-center mt-1">
                                                                            {formatCurrency((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0))}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-blue-700 uppercase tracking-wide leading-tight font-medium">% RE Over BE ({FY.prev})</Label>
                                                                        <p className="text-sm font-semibold text-slate-800 font-numeric h-8 flex items-center mt-1">
                                                                            {history?.fy1 && history.fy1 > 0 ? `${(((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0) - history.fy1) / history.fy1 * 100).toFixed(1)}%` : "—"}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {
      /* Group 4: Next Year Budget (2026-27 BE1) - Blue Primary */
    }
                                                            <div className="mb-3">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-blue-800 bg-blue-200 px-2 py-0.5 rounded">FY {FY.next} (BE1)</span>
                                                                    <div className="flex-1 h-px bg-blue-300" />
                                                                </div>
                                                                <div className="grid grid-cols-3 gap-3 p-3 bg-blue-100/50 rounded-lg border border-blue-300">
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">BE {FY.next} (BE1) *</Label>
                                                                        {requiresBreakup(item.objectHead, item.detailHead) ? <div
      onClick={() => !isSubmitted && handleBreakupClick(item)}
      className={cn(
        "h-8 px-3 font-numeric text-sm border-2 border-dashed rounded-md mt-1 flex items-center cursor-pointer transition-all gap-1",
        isSubmitted ? "bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed" : "bg-teal-50 border-teal-400 text-teal-700 hover:border-teal-500 hover:bg-teal-100"
      )}
    >
                                                                                {data.budgetEstimateNextYear > 0 ? formatCurrency(data.budgetEstimateNextYear) : <><Layers size={14} className="text-teal-500" /> Add breakup</>}
                                                                            </div> : <Input
      type="number"
      value={data.budgetEstimateNextYear || ""}
      onChange={(e) => updateFormData(item.id, "budgetEstimateNextYear", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-white mt-1"
    />}
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-blue-700 uppercase tracking-wide leading-tight font-medium">% BE1 Over Current BE</Label>
                                                                        <p className={cn(
      "text-sm font-semibold font-numeric h-8 flex items-center mt-1",
      data.budgetEstimateNextYear && history?.currentYearBE ? (data.budgetEstimateNextYear - history.currentYearBE) / history.currentYearBE < 0 ? "text-red-600" : "text-slate-800" : "text-slate-800"
    )}>
                                                                            {history?.currentYearBE && history.currentYearBE > 0 && data.budgetEstimateNextYear ? `${((data.budgetEstimateNextYear - history.currentYearBE) / history.currentYearBE * 100).toFixed(1)}%` : "—"}
                                                                        </p>
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-blue-700 uppercase tracking-wide leading-tight font-medium">% BE1 Over Current RE</Label>
                                                                        <p className={cn(
      "text-sm font-semibold font-numeric h-8 flex items-center mt-1",
      (history?.actualTillDate || 0) + (data.reviseEstimateCY || 0) > 0 && data.budgetEstimateNextYear ? (data.budgetEstimateNextYear - ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0))) / ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0)) < 0 ? "text-red-600" : "text-slate-800" : "text-slate-800"
    )}>
                                                                            {(history?.actualTillDate || 0) + (data.reviseEstimateCY || 0) > 0 && data.budgetEstimateNextYear ? `${((data.budgetEstimateNextYear - ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0))) / ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0)) * 100).toFixed(1)}%` : "—"}
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            {
      /* Group 5: Forward Estimates (BE2, BE3) - Violet */
    }
                                                            <div className="mb-3">
                                                                <div className="flex items-center gap-2 mb-2">
                                                                    <span className="text-[10px] font-bold uppercase tracking-wider text-violet-700 bg-violet-100 px-2 py-0.5 rounded">Forward Estimates</span>
                                                                    <div className="flex-1 h-px bg-violet-200" />
                                                                </div>
                                                                <div className="grid grid-cols-2 gap-3 p-3 bg-violet-50/50 rounded-lg border border-violet-200">
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-violet-800 font-semibold uppercase tracking-wide leading-tight">BE {FY.nextPlus1} (BE2)</Label>
                                                                        <Input
      type="number"
      value={data.forwardEstimateY2 || ""}
      onChange={(e) => updateFormData(item.id, "forwardEstimateY2", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-violet-300 focus:border-violet-500 focus:ring-violet-200 bg-white mt-1"
    />
                                                                    </div>
                                                                    <div className="flex flex-col">
                                                                        <Label className="text-xs text-violet-800 font-semibold uppercase tracking-wide leading-tight">BE {FY.nextPlus2} (BE3)</Label>
                                                                        <Input
      type="number"
      value={data.forwardEstimateY3 || ""}
      onChange={(e) => updateFormData(item.id, "forwardEstimateY3", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-violet-300 focus:border-violet-500 focus:ring-violet-200 bg-white mt-1"
    />
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </> : <>
                                                            {
      /* ===== FLAT LAYOUT (Original) ===== */
    }
                                                            {
      /* Row 1: Display Fields - Non-editable */
    }
                                                            <div className="grid grid-cols-8 gap-x-4 gap-y-1 pb-3 border-b border-slate-200">
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Budget Estimate ({FY.prev})</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">{formatCurrency(history?.fy1 || 0)}</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Expenditure ({FY.prev})</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">{formatCurrency(history?.actualTillDate || 0)}</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Budget Estimate ({FY.curr})</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">{formatCurrency(history?.currentYearBE || 0)}</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Budget Allotment ({FY.curr})</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">{formatCurrency(history?.currentYearBE || 0)}</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Reappropriation</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">₹0</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Supplementary Budget</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">₹0</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Total BE ({FY.curr})</Label>
                                                                    <p className="text-sm font-bold text-slate-900 font-numeric mt-1 h-8 flex items-center">{formatCurrency(history?.currentYearBE || 0)}</p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Exp. Upto Cutoff Date</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric mt-1 h-8 flex items-center">{formatCurrency(history?.actualTillDate || 0)}</p>
                                                                </div>
                                                            </div>

                                                            {
      /* Row 2: Input & Calculated Fields - Mixed editable/non-editable */
    }
                                                            <div className="grid grid-cols-8 gap-x-4 gap-y-1 py-3 border-b border-slate-200">
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">Proposed Exp. (Rem. Months) *</Label>
                                                                    <Input
      type="number"
      value={data.reviseEstimateCY || ""}
      onChange={(e) => updateFormData(item.id, "reviseEstimateCY", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-blue-50 mt-1"
    />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">Total Revised Estimate (RE)</Label>
                                                                    <p className="text-sm font-bold text-slate-900 font-numeric h-8 flex items-center mt-1">
                                                                        {formatCurrency((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0))}
                                                                    </p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">% RE Over BE ({FY.prev})</Label>
                                                                    <p className="text-sm font-semibold text-slate-800 font-numeric h-8 flex items-center mt-1">
                                                                        {history?.fy1 && history.fy1 > 0 ? `${(((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0) - history.fy1) / history.fy1 * 100).toFixed(1)}%` : "—"}
                                                                    </p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">BE {FY.next} (BE1) *</Label>
                                                                    {requiresBreakup(item.objectHead, item.detailHead) ? <div
      onClick={() => !isSubmitted && handleBreakupClick(item)}
      className={cn(
        "h-8 px-3 font-numeric text-sm border-2 border-dashed rounded-md mt-1 flex items-center cursor-pointer transition-all gap-1",
        isSubmitted ? "bg-slate-100 border-slate-300 text-slate-500 cursor-not-allowed" : "bg-teal-50 border-teal-400 text-teal-700 hover:border-teal-500 hover:bg-teal-100"
      )}
    >
                                                                            {data.budgetEstimateNextYear > 0 ? formatCurrency(data.budgetEstimateNextYear) : <><Layers size={14} className="text-teal-500" /> Add breakup</>}
                                                                        </div> : <Input
      type="number"
      value={data.budgetEstimateNextYear || ""}
      onChange={(e) => updateFormData(item.id, "budgetEstimateNextYear", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-blue-50 mt-1"
    />}
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">% BE1 Over Current BE</Label>
                                                                    <p className={cn(
      "text-sm font-semibold font-numeric h-8 flex items-center mt-1",
      data.budgetEstimateNextYear && history?.currentYearBE ? (data.budgetEstimateNextYear - history.currentYearBE) / history.currentYearBE < 0 ? "text-red-600" : "text-slate-800" : "text-slate-800"
    )}>
                                                                        {history?.currentYearBE && history.currentYearBE > 0 && data.budgetEstimateNextYear ? `${((data.budgetEstimateNextYear - history.currentYearBE) / history.currentYearBE * 100).toFixed(1)}%` : "—"}
                                                                    </p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-slate-700 uppercase tracking-wide leading-tight font-medium">% BE1 Over Current RE</Label>
                                                                    <p className={cn(
      "text-sm font-semibold font-numeric h-8 flex items-center mt-1",
      (history?.actualTillDate || 0) + (data.reviseEstimateCY || 0) > 0 && data.budgetEstimateNextYear ? (data.budgetEstimateNextYear - ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0))) / ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0)) < 0 ? "text-red-600" : "text-slate-800" : "text-slate-800"
    )}>
                                                                        {(history?.actualTillDate || 0) + (data.reviseEstimateCY || 0) > 0 && data.budgetEstimateNextYear ? `${((data.budgetEstimateNextYear - ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0))) / ((history?.actualTillDate || 0) + (data.reviseEstimateCY || 0)) * 100).toFixed(1)}%` : "—"}
                                                                    </p>
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">BE {FY.nextPlus1} (BE2)</Label>
                                                                    <Input
      type="number"
      value={data.forwardEstimateY2 || ""}
      onChange={(e) => updateFormData(item.id, "forwardEstimateY2", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-blue-50 mt-1"
    />
                                                                </div>
                                                                <div className="flex flex-col">
                                                                    <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide leading-tight">BE {FY.nextPlus2} (BE3)</Label>
                                                                    <Input
      type="number"
      value={data.forwardEstimateY3 || ""}
      onChange={(e) => updateFormData(item.id, "forwardEstimateY3", parseFloat(e.target.value) || 0)}
      placeholder="0"
      disabled={isSubmitted}
      className="h-8 font-numeric text-sm border-blue-300 focus:border-blue-500 focus:ring-blue-200 bg-blue-50 mt-1"
    />
                                                                </div>
                                                            </div>
                                                        </>}

                                                    {
      /* Row 3: DDO Remarks - Editable */
    }
                                                    <div className="pt-3">
                                                        <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide">DDO Remarks</Label>
                                                        <textarea
      value={data.remarks || ""}
      onChange={(e) => updateFormData(item.id, "remarks", e.target.value)}
      onInput={(e) => {
        const target = e.target;
        target.style.height = "auto";
        target.style.height = `${Math.max(48, target.scrollHeight)}px`;
      }}
      onFocus={(e) => {
        const target = e.target;
        if (!target.value) {
          target.style.height = "80px";
        }
      }}
      onBlur={(e) => {
        const target = e.target;
        if (!target.value) {
          target.style.height = "48px";
        }
      }}
      placeholder="Enter remarks/justification (optional)..."
      disabled={isSubmitted}
      className="w-full min-h-[48px] px-3 py-2 text-sm border border-blue-300 rounded focus:border-blue-500 focus:ring-1 focus:ring-blue-200 bg-blue-50 resize-none placeholder:text-slate-500 mt-1 transition-all duration-200"
      maxLength={2e3}
    />
                                                    </div>

                                                    {
      /* Attachment Section */
    }
                                                    <div className="pt-3">
                                                        <Label className="text-xs text-blue-900 font-semibold uppercase tracking-wide">Attachments</Label>
                                                        <div className="mt-1 flex items-center gap-3">
                                                            <label className={cn(
      "flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg cursor-pointer transition-all",
      isSubmitted ? "border-slate-200 bg-slate-50 text-slate-400 cursor-not-allowed" : "border-blue-300 bg-blue-50 text-blue-600 hover:bg-blue-100 hover:border-blue-400"
    )}>
                                                                <Upload size={16} />
                                                                <span className="text-sm font-medium">Upload File</span>
                                                                <input
      type="file"
      className="hidden"
      disabled={isSubmitted}
      multiple
      accept=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png"
      onChange={(e) => {
        if (e.target.files && e.target.files.length > 0) {
          toast.success(`${e.target.files.length} file(s) selected`, {
            description: "Files will be uploaded on save"
          });
        }
      }}
    />
                                                            </label>
                                                            <span className="text-xs text-slate-500">PDF, DOC, XLS, JPG, PNG (Max 5MB)</span>
                                                        </div>
                                                    </div>

                                                    {
      /* Actions Row - Separate line */
    }
                                                    <div className="flex items-center justify-end gap-3 mt-4 pt-4 border-t border-slate-200">
                                                        <Button
      variant="outline"
      size="sm"
      className="h-9 gap-2 border-slate-300 text-slate-600 hover:bg-slate-50"
      onClick={() => handleAuditClick(item)}
    >
                                                            <History size={14} />
                                                            Audit Trail
                                                        </Button>
                                                        <Button
      variant="outline"
      size="sm"
      className="h-9 gap-2"
      onClick={() => handleSaveItem(item.id, item.scheme)}
      disabled={isSubmitted}
    >
                                                            <Save size={14} /> Save Draft
                                                        </Button>
                                                        {isSubmitted && <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-emerald-100 text-emerald-700 text-sm font-medium">
                                                                <Check size={14} />
                                                                Submitted
                                                            </span>}
                                                    </div>
                                                </div>

                                                {
      /* Expanded Section */
    }
                                                {isExpanded && <div className="px-5 py-4 border-t border-slate-100 space-y-5">
                                                        {
      /* Warning for ceiling exceed */
    }
                                                        {exceedsCeiling && <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 flex items-start gap-3">
                                                                <AlertTriangle className="text-amber-500 flex-shrink-0 mt-0.5" size={18} />
                                                                <div>
                                                                    <p className="text-sm font-medium text-amber-800">Budget exceeds ceiling limit</p>
                                                                    <p className="text-xs text-amber-600">Ceiling: {formatCurrency(item.ceilingLimit || 0)}. Please provide justification below.</p>
                                                                </div>
                                                            </div>}

                                                        {
      /* Outcome Budgeting */
    }
                                                        <div>
                                                            <h4 className="text-sm font-semibold text-slate-700 mb-3 flex items-center gap-2">
                                                                <Target size={16} className="text-blue-500" />
                                                                Outcome Budgeting Tags
                                                            </h4>
                                                            <div className="grid grid-cols-3 gap-4">
                                                                <div>
                                                                    <Label className="text-xs text-slate-500">Outcome Category</Label>
                                                                    <Select
      value={data.outcomeCategory}
      onValueChange={(v) => updateFormData(item.id, "outcomeCategory", v)}
      disabled={isSubmitted}
    >
                                                                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                                                                        <SelectContent>
                                                                            {OUTCOME_CATEGORIES.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div>
                                                                    <Label className="text-xs text-slate-500">SDG Goal</Label>
                                                                    <Select
      value={data.sdgGoal}
      onValueChange={(v) => updateFormData(item.id, "sdgGoal", v)}
      disabled={isSubmitted}
    >
                                                                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                                                                        <SelectContent>
                                                                            {SDG_GOALS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div>
                                                                    <Label className="text-xs text-slate-500">SDG Target</Label>
                                                                    <Select
      value={data.sdgTarget}
      onValueChange={(v) => updateFormData(item.id, "sdgTarget", v)}
      disabled={isSubmitted}
    >
                                                                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                                                                        <SelectContent>
                                                                            {SDG_TARGETS.map((t) => <SelectItem key={t} value={t}>{t}</SelectItem>)}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div>
                                                                    <Label className="text-xs text-slate-500">Gender Tag</Label>
                                                                    <Select
      value={data.genderTag}
      onValueChange={(v) => updateFormData(item.id, "genderTag", v)}
      disabled={isSubmitted}
    >
                                                                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                                                                        <SelectContent>
                                                                            {GENDER_TAGS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div>
                                                                    <Label className="text-xs text-slate-500">Geography</Label>
                                                                    <Select
      value={data.geographyTag}
      onValueChange={(v) => updateFormData(item.id, "geographyTag", v)}
      disabled={isSubmitted}
    >
                                                                        <SelectTrigger className="mt-1"><SelectValue placeholder="Select..." /></SelectTrigger>
                                                                        <SelectContent>
                                                                            {GEOGRAPHY_TAGS.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}
                                                                        </SelectContent>
                                                                    </Select>
                                                                </div>
                                                                <div className="flex items-end">
                                                                    <label className="flex items-center gap-2 h-10 cursor-pointer">
                                                                        <input
      type="checkbox"
      checked={data.scstTag}
      onChange={(e) => updateFormData(item.id, "scstTag", e.target.checked)}
      disabled={isSubmitted}
      className="w-4 h-4 rounded border-slate-300"
    />
                                                                        <span className="text-sm text-slate-700">SC/ST Component</span>
                                                                    </label>
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {
      /* Remarks */
    }
                                                        <div>
                                                            <Label className="text-xs text-slate-500">Remarks / Justification</Label>
                                                            <Textarea
      value={data.creatorRemarks}
      onChange={(e) => updateFormData(item.id, "creatorRemarks", e.target.value)}
      placeholder="Add any remarks or justification for this estimation..."
      disabled={isSubmitted}
      className="mt-1"
      rows={2}
    />
                                                        </div>

                                                        {
      /* Breakup Section */
    }
                                                        {needsBreakup && <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                                                                <div className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-2">
                                                                        <Layers className="text-blue-600" size={18} />
                                                                        <span className="font-medium text-blue-800">Item-wise Breakup Required</span>
                                                                        {breakupData[item.id]?.length > 0 && <span className="bg-blue-200 text-blue-800 px-2 py-0.5 rounded-full text-xs font-semibold">
                                                                                {breakupData[item.id].length} items
                                                                            </span>}
                                                                    </div>
                                                                    <Button
      variant="outline"
      size="sm"
      className="bg-white"
      onClick={() => handleBreakupClick(item)}
      disabled={isSubmitted}
    >
                                                                        {breakupData[item.id]?.length > 0 ? "Edit Breakup" : "Add Breakup"}
                                                                    </Button>
                                                                </div>
                                                            </div>}
                                                    </div>}
                                            </>}
                                    </CardContent>
                                </Card>;
  })}
                    </div>

                    {filteredItems.length === 0 && <div className="flex flex-col items-center justify-center py-20 text-slate-400">
                            <Search size={48} className="mb-4 opacity-30" />
                            <p className="text-lg font-medium text-slate-600">No budget lines found</p>
                            <p className="text-sm">Try adjusting your search or filters</p>
                        </div>}
                    </>}
                </div>

                {
    /* Go to Top Button */
  }
                {showScrollTop && <button
    onClick={scrollToTop}
    className="fixed bottom-24 right-2 z-50 h-8 w-8 rounded-full bg-slate-400/50 text-white shadow-md hover:bg-blue-600 hover:scale-125 transition-all duration-300 flex items-center justify-center opacity-60 hover:opacity-100"
    aria-label="Go to top"
  >
                        <ArrowUp size={14} />
                    </button>}
            </main>

            {
    /* Fixed Footer with Batch Submit */
  }
            {role === "creator" && <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="w-full flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">{getFilledCount()}</span>
                                <span className="text-slate-400"> / </span>
                                <span>{items.length}</span>
                                <span className="ml-1">budget lines filled</span>
                            </div>
                            {validateBudgetLines().length > 0 && <div className="flex items-center gap-1.5 text-amber-600 text-sm">
                                    <AlertCircle size={16} />
                                    <span>{validateBudgetLines().length} line(s) need attention</span>
                                </div>}
                        </div>
                        <Button
    size="lg"
    className="gap-2 bg-blue-600 hover:bg-blue-700 px-6"
    onClick={handleBatchSubmit}
    disabled={submittedItems.size === items.length || (role === "creator" && !canSubmitAllSchemes)}
  >
                            <Send size={18} />
                            {submittedItems.size === items.length ? "All Submitted" : "Submit All to Verifier"}
                        </Button>
                    </div>
                </footer>}

            {
    /* Footer for Verifier role */
  }
            {role === "verifier" && <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="w-full flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">{getFilledCount()}</span>
                                <span className="text-slate-400"> / </span>
                                <span>{items.length}</span>
                                <span className="ml-1">budget lines reviewed</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
    size="lg"
    variant="outline"
    className="gap-2 border-orange-300 text-orange-600 hover:bg-orange-50 hover:border-orange-400 px-6"
    onClick={() => {
      toast.info("Return to Creator", {
        description: "Items will be returned to DDO Creator for corrections"
      });
    }}
  >
                                <RotateCcw size={18} />
                                Return to Creator
                            </Button>
                            <Button
    size="lg"
    className="gap-2 bg-blue-600 hover:bg-blue-700 px-6"
    onClick={handleBatchSubmit}
    disabled={submittedItems.size === items.length}
  >
                                <ArrowRight size={18} />
                                {submittedItems.size === items.length ? "All Forwarded" : "Forward to Approver"}
                            </Button>
                        </div>
                    </div>
                </footer>}

            {
    /* Footer for Approver role */
  }
            {role === "approver" && <footer className="flex-shrink-0 bg-white border border-slate-200 mx-[40px] mb-4 px-4 py-3 shadow-lg rounded-xl z-40">
                    <div className="w-full flex items-center justify-between">
                        <div className="flex items-center gap-4">
                            <div className="text-sm text-slate-600">
                                <span className="font-semibold text-slate-900">{getFilledCount()}</span>
                                <span className="text-slate-400"> / </span>
                                <span>{items.length}</span>
                                <span className="ml-1">budget lines reviewed</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-3">
                            <Button
    size="lg"
    variant="outline"
    className="gap-2 border-orange-300 text-orange-600 hover:bg-orange-50 hover:border-orange-400 px-6"
    onClick={() => {
      toast.info("Return to Verifier", {
        description: "Items will be returned to DDO Verifier for corrections"
      });
    }}
  >
                                <RotateCcw size={18} />
                                Return to Verifier
                            </Button>
                            <Button
    size="lg"
    className="gap-2 bg-emerald-600 hover:bg-emerald-700 px-6"
    onClick={handleBatchSubmit}
    disabled={submittedItems.size === items.length}
  >
                                <CheckCircle2 size={18} />
                                {submittedItems.size === items.length ? "All Approved" : "Approve & Send to BCO"}
                            </Button>
                        </div>
                    </div>
                </footer>}
        </div>;
}
