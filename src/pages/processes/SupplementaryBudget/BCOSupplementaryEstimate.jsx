import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { SupplementaryBudgetGrid } from '@/features/supplementary-budget/components/SupplementaryBudgetGrid';
import {
    saveSupplementaryDraft,
    submitSupplementaryBudget,
} from '@/services/supplementaryBudgetApi';

/**
 * BCO Supplementary Budget — Step 2: Estimation.
 *
 * Thin orchestrator that owns state and side-effects.
 * All rendering is delegated to SupplementaryBudgetGrid which visually
 * mirrors the DDO Budget Expenditure estimation screen (SmartBudgetGrid /
 * TableBudgetGrid) with supplementary-specific fields.
 *
 * Route: /supplementary-budget/bco-creator/estimate
 */
export default function BCOSupplementaryEstimate() {
    const location = useLocation();
    const navigate = useNavigate();

    const selectedLines = location.state?.selectedLines || [];

    // Redirect to Step 1 if accessed without state (e.g. direct URL)
    useEffect(() => {
        if (selectedLines.length === 0) {
            navigate('/supplementary-budget/bco-creator', { replace: true });
        }
    }, [selectedLines.length, navigate]);

    const [suppNumber, setSuppNumber] = useState('1st');

    // { [lineId]: { probableExp, totalRequirement, savingMode, savingFromSurrender,
    //               savingFromReappropriation, sharingSource, sharingPercentage,
    //               centreShare, stateShare, remarks } }
    // Lines can be extended mid-estimation via the HoA Mapping dialog inside the grid.
    const [extraLines, setExtraLines] = useState([]);
    const allLines = [...selectedLines, ...extraLines];

    const handleAddLine = useCallback((hoas) => {
        const newLines = hoas.map((hoa, i) => ({
            id: hoa.id,
            srNo: String(allLines.length + i + 1),
            demandNo: hoa.demandNo,
            majorHead: hoa.majorHead,
            subMajorHead: hoa.subMajorHead,
            minorHead: hoa.minorHead,
            segmentHead: hoa.segmentHead,
            objectHead: hoa.objectHead,
            detailHead: hoa.detailHead,
            chargedOrVoted: hoa.chargedOrVoted === 'C' ? 'Charged' : 'Voted',
            budgetHead: [hoa.demandNo, hoa.majorHead, hoa.subMajorHead, hoa.minorHead, hoa.segmentHead, hoa.schemeCode, hoa.chargedOrVoted, hoa.objectHead, hoa.detailHead].join('-'),
            scheme: `(${hoa.schemeCode}) ${hoa.description}`,
            schemeNomenclature: hoa.description,
            budgetEstimate: 1000,
            expenditure: 0,
        }));
        setExtraLines((prev) => [...prev, ...newLines]);
        setFormData((prev) => {
            const next = { ...prev };
            newLines.forEach((l) => {
                next[l.id] = {
                    probableExp: '', totalRequirement: '', savingMode: false,
                    savingFromSurrender: 'none', savingFromReappropriation: 'none',
                    sharingSource: '', sharingPercentage: '',
                    centreShare: '', stateShare: '', remarks: '', attachmentName: '', attachmentName: '',
                };
            });
            return next;
        });
        toast.success(`${newLines.length} budget line${newLines.length > 1 ? 's' : ''} added`);
    }, [allLines.length]);

    const [formData, setFormData] = useState(() => {
        const d = {};
        selectedLines.forEach((l) => {
            d[l.id] = {
                probableExp: '',
                totalRequirement: '',
                savingMode: false,
                savingFromSurrender: 'none',
                savingFromReappropriation: 'none',
                sharingSource: '',
                sharingPercentage: '',
                centreShare: '',
                stateShare: '',
                remarks: '',
            };
        });
        return d;
    });

    const [errors, setErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);
    const [saving, setSaving] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleFieldChange = useCallback((lineId, field, value) => {
        setFormData((prev) => ({
            ...prev,
            [lineId]: { ...prev[lineId], [field]: value },
        }));
        // Clear field error on change
        setErrors((prev) => {
            if (!prev[lineId]?.[field]) return prev;
            const lineErrs = { ...prev[lineId] };
            delete lineErrs[field];
            if (Object.keys(lineErrs).length === 0) {
                const next = { ...prev };
                delete next[lineId];
                return next;
            }
            return { ...prev, [lineId]: lineErrs };
        });
    }, []);

    const validate = useCallback(() => {
        const newErrors = {};
        selectedLines.forEach((line) => {
            const d = formData[line.id] || {};
            const lineErrs = {};
            if (!String(d.probableExp ?? '').trim() || Number(d.probableExp) < 0) {
                lineErrs.probableExp = 'Required — must be ≥ 0';
            }
            if (!String(d.totalRequirement ?? '').trim() || Number(d.totalRequirement) < 0) {
                lineErrs.totalRequirement = 'Required — must be ≥ 0';
            }
            if (!String(d.remarks ?? '').trim()) {
                lineErrs.remarks = 'Justification is mandatory';
            }
            if (Object.keys(lineErrs).length) newErrors[line.id] = lineErrs;
        });
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    }, [selectedLines, formData]);

    const handleSave = useCallback(async () => {
        setSaving(true);
        try {
            await saveSupplementaryDraft({
                suppNumber,
                lines: selectedLines.map((l) => ({ lineId: l.id, ...formData[l.id] })),
            });
            toast.success('Draft saved');
        } catch {
            toast.error('Failed to save draft');
        } finally {
            setSaving(false);
        }
    }, [selectedLines, formData, suppNumber]);

    const handleSubmit = useCallback(async () => {
        if (!validate()) {
            const errCount = Object.keys(errors).length;
            toast.error('Please fix errors before submitting', {
                description: `${errCount} line${errCount > 1 ? 's' : ''} have missing or invalid data`,
            });
            return;
        }
        setSubmitting(true);
        try {
            const result = await submitSupplementaryBudget({
                suppNumber,
                fy: new Date().getMonth() < 3
                    ? `${new Date().getFullYear() - 1}-${String(new Date().getFullYear()).slice(-2)}`
                    : `${new Date().getFullYear()}-${String(new Date().getFullYear() + 1).slice(-2)}`,
                lines: selectedLines.map((l) => ({
                    lineId: l.id,
                    budgetHead: l.budgetHead,
                    ...formData[l.id],
                })),
            });
            setSubmitted(true);
            toast.success('Submitted to BCO Verifier', {
                description: `Reference: ${result.referenceNo}`,
            });
        } catch {
            toast.error('Submission failed');
        } finally {
            setSubmitting(false);
        }
    }, [validate, errors, selectedLines, formData, suppNumber]);

    const handleClose = useCallback(() => {
        navigate('/supplementary-budget/bco-creator');
    }, [navigate]);

    if (selectedLines.length === 0) return null;

    return (
        <SupplementaryBudgetGrid
            items={allLines}
            suppNumber={suppNumber}
            onSuppNumberChange={setSuppNumber}
            formData={formData}
            onFieldChange={handleFieldChange}
            onAddLine={handleAddLine}
            onSaveDraft={handleSave}
            onSubmit={handleSubmit}
            onClose={handleClose}
            isSubmitting={submitting}
            isSaving={saving}
            isSubmitted={submitted}
            errors={errors}
        />
    );
}
