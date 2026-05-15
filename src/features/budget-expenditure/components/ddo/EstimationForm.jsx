import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Save, Send, AlertTriangle, CheckCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/features/budget-expenditure/components/primitives/button";
import { BudgetLineItemCard } from "@/features/budget-expenditure/components/shared/BudgetLineItemCard";
import { HistoricalTrends } from "@/features/budget-expenditure/components/shared/HistoricalTrends";
import { EstimationInputs } from "@/features/budget-expenditure/components/shared/EstimationInputs";
import { RemarksSection } from "@/features/budget-expenditure/components/shared/RemarksSection";
import { OutcomeBudgetingSection } from "@/features/budget-expenditure/components/shared/OutcomeBudgetingSection";
import { CapitalRequirementsSection } from "@/features/budget-expenditure/components/shared/CapitalRequirementsSection";
import { CeilingExceedSection } from "@/features/budget-expenditure/components/shared/CeilingExceedSection";
import {
  getBudgetLineItemById,
  getHistoricalDataByBudgetLineId,
  calculatePercentageDeviation
} from "@/features/budget-expenditure/data/mockData";
export function EstimationForm({ estimationId, budgetLineItemId, initialData, mode, userRole = "creator" }) {
  const navigate = useNavigate();
  const budgetLine = getBudgetLineItemById(budgetLineItemId);
  const historicalData = getHistoricalDataByBudgetLineId(budgetLineItemId);
  const [formData, setFormData] = useState({
    reviseEstimateCY: initialData?.reviseEstimateCY || 0,
    budgetEstimateNextYear: initialData?.budgetEstimateNextYear || 0,
    forwardEstimateY2: initialData?.forwardEstimateY2 || 0,
    forwardEstimateY3: initialData?.forwardEstimateY3 || 0,
    creatorRemarks: initialData?.creatorRemarks || "",
    // Outcome budgeting fields
    outcomeCategory: initialData?.outcomeCategory || "",
    sdgGoal: initialData?.sdgGoal || "",
    sdgTarget: initialData?.sdgTarget || "",
    genderTag: initialData?.genderTag || "General",
    scstTag: initialData?.scstTag || false,
    geographyTag: initialData?.geographyTag || "",
    // Ceiling exceed fields
    exceedJustification: initialData?.exceedJustification || "",
    exceedAttachment: initialData?.exceedAttachment || "",
    // Assets (typed for different categories)
    typedAssets: []
  });
  const [saving, setSaving] = useState(false);
  if (!budgetLine || !historicalData) {
    return <div>Budget line item not found</div>;
  }
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };
  const handleSave = async (submit = false) => {
    setSaving(true);
    await new Promise((resolve) => setTimeout(resolve, 1e3));
    setSaving(false);
    if (submit) {
      navigate("/budget/budget-expenditure/ddo-creator/grid");
    }
  };
  const exceedsCeiling = formData.budgetEstimateNextYear > budgetLine.ceilingLimit;
  const percentageDeviation = calculatePercentageDeviation(
    formData.budgetEstimateNextYear,
    formData.reviseEstimateCY
  );
  return <div className="space-y-6">
            <div className="max-w-6xl mx-auto space-y-6">
                {
    /* Header */
  }
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <Link to={userRole === "verifier" ? "/budget/budget-expenditure/ddo-verifier/grid" : userRole === "approver" ? "/budget/budget-expenditure/ddo-approver/grid" : "/budget/budget-expenditure/ddo-creator/grid"}>
                            <Button variant="ghost" size="sm" className="gap-2">
                                <ArrowLeft size={16} />
                                Back
                            </Button>
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-900">
                                {mode === "create" ? "New" : userRole === "verifier" ? "Verify" : userRole === "approver" ? "Approve" : "Edit"} Budget Estimation
                            </h1>
                            <p className="text-slate-500 mt-1">
                                {userRole === "verifier" ? "Review and verify the estimation" : userRole === "approver" ? "Review and approve the estimation" : "Fill in the estimation details below"}
                            </p>
                        </div>
                    </div>
                    <div className="flex gap-3">
                        {userRole === "creator" && <>
                                <Button
    variant="outline"
    className="gap-2"
    onClick={() => handleSave(false)}
    disabled={saving}
  >
                                    <Save size={16} />
                                    Save Draft
                                </Button>
                                <Button
    className="gap-2"
    onClick={() => handleSave(true)}
    disabled={saving || formData.budgetEstimateNextYear === 0}
  >
                                    <Send size={16} />
                                    Submit for Verification
                                </Button>
                            </>}
                        {userRole === "verifier" && <>
                                <Button
    variant="outline"
    className="gap-2"
    onClick={() => handleSave(false)}
    disabled={saving}
  >
                                    <Save size={16} />
                                    Save Changes
                                </Button>
                                <Button
    variant="outline"
    className="gap-2 text-orange-600 border-orange-300  hover:bg-orange-50"
    onClick={() => navigate("/budget/budget-expenditure/ddo-verifier")}
  >
                                    Return to Creator
                                </Button>
                                <Button
    className="gap-2"
    onClick={() => handleSave(true)}
    disabled={saving}
  >
                                    Forward to Approver
                                </Button>
                            </>}
                        {userRole === "approver" && <>
                                <Button
    variant="outline"
    className="gap-2"
    onClick={() => handleSave(false)}
    disabled={saving}
  >
                                    <Save size={16} />
                                    Save Changes
                                </Button>
                                <Button
    variant="outline"
    className="gap-2 text-orange-600 border-orange-300 hover:bg-orange-50"
    onClick={() => navigate("/budget/budget-expenditure/ddo-approver")}
  >
                                    Return to Verifier
                                </Button>
                                <Button
    className="gap-2 bg-emerald-600 hover:bg-emerald-700"
    onClick={() => handleSave(true)}
    disabled={saving}
  >
                                    <CheckCircle size={16} />
                                    Approve & Send to BCO
                                </Button>
                            </>}
                    </div>
                </div>

                {
    /* Warning for ceiling excess */
  }
                {exceedsCeiling && <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4 flex items-start gap-3">
                        <AlertTriangle className="text-red-600 mt-0.5" size={20} />
                        <div className="flex-1">
                            <h4 className="font-semibold text-red-900">Ceiling Limit Exceeded</h4>
                            <p className="text-sm text-red-700 mt-1">
                                The Budget Estimate exceeds the ceiling limit. You must provide justification and supporting documents.
                            </p>
                        </div>
                    </div>}

                {
    /* Budget Line Info */
  }
                <BudgetLineItemCard item={budgetLine} />

                {
    /* Historical Trends */
  }
                <HistoricalTrends data={historicalData} />

                {
    /* Estimation Inputs */
  }
                <EstimationInputs
    reviseEstimateCY={formData.reviseEstimateCY}
    budgetEstimateNextYear={formData.budgetEstimateNextYear}
    forwardEstimateY2={formData.forwardEstimateY2}
    forwardEstimateY3={formData.forwardEstimateY3}
    ceilingLimit={budgetLine.ceilingLimit}
    currentYearBE={historicalData.currentYearBE}
    onChange={handleInputChange}
  />

                {
    /* Outcome-Based Budgeting */
  }
                <OutcomeBudgetingSection
    outcomeCategory={formData.outcomeCategory}
    sdgGoal={formData.sdgGoal}
    sdgTarget={formData.sdgTarget}
    genderTag={formData.genderTag}
    scstTag={formData.scstTag}
    geographyTag={formData.geographyTag}
    onChange={(field, value) => setFormData((prev) => ({ ...prev, [field]: value }))}
  />

                {
    /* Asset / Capital Requirements */
  }
                <CapitalRequirementsSection
    assets={formData.typedAssets}
    onChange={(typedAssets) => setFormData((prev) => ({ ...prev, typedAssets }))}
  />

                {
    /* Ceiling Exceed Section */
  }
                <CeilingExceedSection
    exceedsCeiling={exceedsCeiling}
    justification={formData.exceedJustification}
    attachment={formData.exceedAttachment}
    onJustificationChange={(value) => setFormData((prev) => ({ ...prev, exceedJustification: value }))}
    onAttachmentChange={(value) => setFormData((prev) => ({ ...prev, exceedAttachment: value }))}
  />

                {
    /* Remarks */
  }
                <RemarksSection
    remarks={formData.creatorRemarks ? [{
      id: "1",
      author: "Rajesh Kumar",
      role: "DDO Creator",
      content: formData.creatorRemarks,
      timestamp: (/* @__PURE__ */ new Date()).toLocaleString()
    }] : []}
    canAddRemark={true}
    onAddRemark={(content) => setFormData((prev) => ({ ...prev, creatorRemarks: content }))}
    placeholder="Add remarks about this estimation..."
  />

                {
    /* Summary Card */
  }
                <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
                    <h3 className="text-lg font-semibold text-blue-900 mb-4">Estimation Summary</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                            <p className="text-sm text-blue-600">Revised Estimate (CY)</p>
                            <p className="text-xl font-bold text-blue-900 mt-1">
                                {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(formData.reviseEstimateCY)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-blue-600">Budget Estimate (NY)</p>
                            <p className="text-xl font-bold text-blue-900 mt-1">
                                {new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 0 }).format(formData.budgetEstimateNextYear)}
                            </p>
                        </div>
                        <div>
                            <p className="text-sm text-blue-600">% Deviation</p>
                            <p className="text-xl font-bold text-blue-900 mt-1">{percentageDeviation.toFixed(2)}%</p>
                        </div>
                        <div>
                            <p className="text-sm text-blue-600">Ceiling Status</p>
                            <p className={`text-xl font-bold mt-1 ${exceedsCeiling ? "text-red-600" : "text-emerald-600"}`}>
                                {exceedsCeiling ? "Exceeded" : "Within Limit"}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>;
}
