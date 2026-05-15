import React, { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { Alert, Box, CircularProgress } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { showErrorToast } from '../../../components/ui/Toast';
import { FormLayout, FormSection } from '../../../components/Layout/FormLayout';
import AuditTrailTable from '../audit';
import { useAuditTrail } from '../hooks/useAuditTrail.js';

import Button from '../../../components/ui/Button/Button';
import { InputField } from '../../../components/ui/InputField';
import { ActionBar } from '../../../components/ui/ActionBar';
import Modal from '../../../components/ui/Modal';
import {
    BUDGET_HEAD_ACTIONS,
    BUDGET_HEAD_CONFIG,
    BUDGET_HEAD_HEADERS,
    BUDGET_HEAD_REMARKS,
    getBudgetHeadFields,
    getRoleRemarksStructure,
} from '../utils/headConfig.js';
import { resolveRecordId } from '../services/serviceUtils.js';
import { useCurrentUser } from '../../../hooks/useCurrentUser.js';
import { AttachmentSection } from './AttachmentSection';
import { useAttachments } from './AttachmentSection';
import LockedHeadView, { getLockedHeader } from './LockedHeadView.jsx';

// ─── Helpers ──────────────────────────────────────────────────────────────────

const buildDefaultFormData = (fields) => {
    return fields.reduce((accumulator, field) => {
        accumulator[field.id] = field.defaultValue ?? '';
        return accumulator;
    }, { txnDtlId: '' });
};

const getInputType = ({ field, role, editingFields }) => {
    const mode = field.roles[role];
    const isEditing = editingFields[field.id];

    if (mode === 'readonly' && isEditing) return field.type;

    if (mode === 'readonly') {
        if (field.type === 'dropdown') return 'readonlyDropdown';
        if (field.type === 'textarea') return 'readonlyTextarea';
        return 'readonly';
    }

    return field.type;
};

const isFieldEditable = ({ field, role, editingFields }) => {
    return (
        field.roles[role] === 'readonly' &&
        field.editableRoles?.includes(role) &&
        !editingFields[field.id]
    );
};

const getActionSuccessMessage = ({ role, variant, action }) => {
    if (variant === 'draft') return 'Draft saved successfully.';
    if (action === 'update') {
        if (role === 'creator' && variant === 'submit') return 'Updated record submitted to verifier.';
    }
    if (role === 'creator' && variant === 'submit') return 'Record submitted to verifier.';
    if (role === 'verifier' && variant === 'submit') return 'Record forwarded to approver.';
    if (role === 'approver' && variant === 'submit') return 'Record approved successfully.';
    if (role === 'verifier' && variant === 'return') return 'Record sent back to creator.';
    if (role === 'approver' && variant === 'return') return 'Record sent back to verifier.';
    return 'Action completed successfully.';
};

const isRecordLockedForRole = (role, status, hasRecord) => {
    if (!hasRecord) return false;
    if (status == null) return false;

    // Creator can edit when: draft (1), returned-create (5), returned-update (11)
    if (role === 'creator') return ![1, 5, 11].includes(status);
    // Verifier can edit when: submitted-create (2), returned-create (6), submitted-update (8), returned-update (12)
    if (role === 'verifier') return ![2, 6, 8, 12].includes(status);
    // Approver can edit when: submitted-create (3), submitted-update (9)
    if (role === 'approver') return ![3, 9].includes(status);
    return false;
};

/** Approvals from which Search & Update is allowed to open the form in edit mode (creator). */
const SEARCH_UPDATE_APPROVED_STATUSES = [4, 10];

// ─── Component ────────────────────────────────────────────────────────────────

const BudgetHeadScreen = ({
    role,
    budgetHeadType,
    integrationConfig,
}) => {
    const requiresRecordIdForReview = integrationConfig.requiresRecordIdForReview ?? true;
    const fields = useMemo(() => getBudgetHeadFields(budgetHeadType), [budgetHeadType]);
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { userId } = useCurrentUser();

    const shouldFetchAudit = (role === 'verifier' || role === 'approver');

    // ── Sprint 2: Detect action from URL params ───────────────────────────────
    // action = 'update' when navigating from search page or when record exists
    // action = 'create' (default) when creating new
    const action = searchParams.get('action') || 'create';
    const isUpdateFlow = action === 'update';
    // Search page only; indicates creator opened "Update" on an approved row.
    const fromSearch = searchParams.get('fromSearch') === '1';
    const updateReadonlyFields = BUDGET_HEAD_CONFIG[budgetHeadType]?.updateReadonlyFields || [];

    const [recordId, setRecordId] = useState(
        searchParams.get('id') || searchParams.get('txnDtlId') || ''
    );

    // ── KEY FIX: track whether we've already loaded the record once ──────────
    // We use a ref keyed on the recordId so that when integrationConfig changes
    // (e.g. because selectedSector/selectedMajor state updated inside the Screen
    // component, which rebuilds the useMemo), we do NOT re-fetch and overwrite
    // the user's current form edits.
    const loadedRecordIdRef = useRef('');

    const {
        entries: auditEntries,
        loading: auditLoading,
        error: auditError,
        refetch: refetchAudit,
    } = useAuditTrail(
        shouldFetchAudit ? recordId : null,
        budgetHeadType
    );

    const [recordStatus, setRecordStatus] = useState(null);

    const [formData, setFormData] = useState(() => buildDefaultFormData(fields));
    const [initialFormData, setInitialFormData] = useState(() => buildDefaultFormData(fields));
    
    // ── Consolidated remarks state (creator, verifier, approver) ───────────────
    const [allRemarks, setAllRemarks] = useState({
        creatorRemarks: '',
        verifierRemarks: '',
        approverRemarks: '',
    });
    const [initialAllRemarks, setInitialAllRemarks] = useState({
        creatorRemarks: '',
        verifierRemarks: '',
        approverRemarks: '',
    });

    const [editingFields, setEditingFields] = useState({});
    const [errors, setErrors] = useState({});
    const [loadError, setLoadError] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const attachmentState = useAttachments();


    const defaultFormData = useMemo(() => buildDefaultFormData(fields), [fields]);

    // Worklist: normal queue lock. Search → update on approved (4) / update-approved
    // (10): creator must be able to edit; same URL without fromSearch=1 (e.g. worklist) stays locked.
    const isLocked = useMemo(() => {
        const baseLocked = isRecordLockedForRole(role, recordStatus, Boolean(recordId));
        if (role === 'creator' && isUpdateFlow && fromSearch && recordId) {
            const s = recordStatus == null ? null : Number(recordStatus);
            if (s != null && SEARCH_UPDATE_APPROVED_STATUSES.includes(s)) {
                return false;
            }
        }
        return baseLocked;
    }, [role, isUpdateFlow, fromSearch, recordId, recordStatus]);
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        variant: null,
        title: '',
        description: '',
    });

    // Result modal — replaces toast for final success/error feedback
    const [resultModal, setResultModal] = useState({
        open: false,
        type: 'success',   // 'success' | 'error'
        title: '',
    });

    // ── Load record ───────────────────────────────────────────────────────────
    // IMPORTANT: we intentionally do NOT include `integrationConfig` in the
    // dependency array. integrationConfig is rebuilt every time a dependent
    // dropdown state changes (e.g. selectedSector inside MajorHeadScreen), but
    // that must NOT trigger a fresh fetch — doing so would overwrite whatever
    // the user has selected in the form.
    //
    // We only want to re-fetch when the recordId itself changes (e.g. navigating
    // to a different record, or after a submit that returns a new id).
    // The loadedRecordIdRef guard adds a second layer of protection.
    useEffect(() => {
        // Skip if no record to load
        if (!recordId) {
            setLoadError('');
            setRecordStatus(null);
            loadedRecordIdRef.current = '';
            return;
        }

        // Skip if we've already loaded THIS record — prevents re-fetch when
        // integrationConfig reference changes due to dropdown state updates
        if (loadedRecordIdRef.current === recordId) {
            return;
        }

        let isActive = true;

        const loadRecord = async () => {
            setLoading(true);
            setLoadError('');

            try {
                const record = await integrationConfig.fetchById(recordId);
                const mappedRecord = integrationConfig.mapRecordToFormData(record);
                const nextFormData = { ...defaultFormData, ...mappedRecord };

                if (!isActive) return;

                // Mark this recordId as loaded so we don't fetch again
                loadedRecordIdRef.current = recordId;

                setFormData(nextFormData);
                setInitialFormData(nextFormData);

                const rawRecord = Array.isArray(record) ? record[0] : record;
                // 2. Load existing attachments (Files AND URLs) into UI state
                    attachmentState.loadFromServer(
                        record.files || [], 
                        record.urls || [], 
                        import.meta.env.VITE_API_BASE_URL || ''
                    );
                const workflowStatus = rawRecord?.status ?? null;
                setRecordStatus(workflowStatus != null ? Number(workflowStatus) : null);

                // Collect all available remarks
                const nextAllRemarks = {
                    creatorRemarks: nextFormData.creatorRemarks || '',
                    verifierRemarks: nextFormData.verifierRemarks || '',
                    approverRemarks: nextFormData.approverRemarks || '',
                };
                
                setAllRemarks(nextAllRemarks);
                setInitialAllRemarks(nextAllRemarks);

                const nextRecordId = resolveRecordId(record) || resolveRecordId(mappedRecord) || recordId;
                setRecordId(String(nextRecordId));
                

            } catch (error) {
                if (!isActive) return;
                const message = error?.response?.data?.message || error?.message || 'Unable to load record data.';
                setLoadError(message);
            } finally {
                if (isActive) setLoading(false);
            }
        };

        loadRecord();
        return () => { isActive = false; };

        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [recordId, defaultFormData, role]);
    // NOTE: integrationConfig is intentionally excluded from deps — see comment above.

    useEffect(() => {
        if (recordId) return;
        setFormData(defaultFormData);
        setInitialFormData(defaultFormData);
        setRecordStatus(null);
        setAllRemarks({ creatorRemarks: '', verifierRemarks: '', approverRemarks: '' });
        setInitialAllRemarks({ creatorRemarks: '', verifierRemarks: '', approverRemarks: '' });
        setEditingFields({});
        setErrors({});
        loadedRecordIdRef.current = '';
        

    }, [defaultFormData, recordId]);

    useEffect(() => {
        if (integrationConfig.onFormDataChange) {
            setFormData((prev) => integrationConfig.onFormDataChange(prev));
        }
    }, [integrationConfig]);



    // ── Visible fields ────────────────────────────────────────────────────────
    // Sprint 2: Hide activeStatus when action is 'create'
    const visibleFields = fields
        .filter((field) => {
            if (field.id === 'activeStatus' && !isUpdateFlow) return false;
            return field.roles[role] !== 'hidden';
        })
        .map((field) => {
            const overrides = integrationConfig.getFieldOverrides?.({ field, formData, role }) || {};
            return {
                ...field,
                ...overrides,
                props: {
                    ...(field.props || {}),
                    ...(overrides.props || {}),
                },
            };
        });


    // Sprint 2: Filter out draft action during update flow
    const actions = isUpdateFlow
        ? (BUDGET_HEAD_ACTIONS[role] || []).filter((a) => a.variant !== 'draft')
        : BUDGET_HEAD_ACTIONS[role];
    const configName = BUDGET_HEAD_CONFIG[budgetHeadType]?.name || budgetHeadType;

    // Sprint 2: Dynamic header based on action
    const headerKey = isUpdateFlow ? `update_${role}` : role;
    const headerFn = BUDGET_HEAD_HEADERS[headerKey] || BUDGET_HEAD_HEADERS[role];
    const header = headerFn(configName);
    const lockedHeader = getLockedHeader({ configName, isUpdateFlow });

    // ── Handlers ──────────────────────────────────────────────────────────────
    const handleFieldChange = (fieldId) => (value) => {
        const nextErrors = { ...errors };
        delete nextErrors[fieldId];
        setErrors(nextErrors);

        const patch = integrationConfig.getAdditionalFieldUpdates?.({
            fieldId,
            value,
            formData,
        }) || {};

        setFormData((prev) => ({ ...prev, [fieldId]: value, ...patch }));


    };

    const handleEditToggle = (fieldId) => () => {
        setEditingFields((prev) => ({ ...prev, [fieldId]: true }));
    };

    const handleReset = () => {
        setFormData(initialFormData);
        setAllRemarks(initialAllRemarks);
        setEditingFields({});
        setErrors({});
    };

    const validateForm = () => {
        const nextErrors = {};
        visibleFields.forEach((field) => {
            const value = formData[field.id];
            const customError = integrationConfig.validateField?.({ field, value, formData, role });
            if (customError) { nextErrors[field.id] = customError; return; }
            if (field.required && (value === '' || value == null)) {
                nextErrors[field.id] = `${field.label} is required.`;
                return;
            }
            if (field.validation?.pattern && value && !field.validation.pattern.test(String(value))) {
                nextErrors[field.id] = field.validation.message || `Invalid ${field.label}.`;
                return;
            }
            if (field.validation?.custom && value) {
                const customValidationResult = field.validation.custom(value);
                if (customValidationResult !== true) {
                    nextErrors[field.id] = customValidationResult;
                }
            }
        });
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleAction = (variant) => async () => {
        if (variant === 'reset') { handleReset(); return; }

        if ((role === 'verifier' || role === 'approver') && requiresRecordIdForReview && !recordId) {
            showErrorToast('Validation Error', 'Record id is required for verify and approve flows.');
            return;
        }

        // Get editable remarks key for current role (e.g., 'creatorRemarks', 'verifierRemarks', ...)
        const { editableRemarksKey } = getRoleRemarksStructure(role);
        const editableRemarks = allRemarks[editableRemarksKey] || '';

        if (variant === 'return' && !editableRemarks.trim()) {
            showErrorToast('Validation Error', 'Remarks are mandatory for return actions.');
            return;
        }

        if (!validateForm()) {
            showErrorToast('Validation Error', 'Please fix the highlighted fields before continuing.');
            return;
        }

        if (role === 'creator') {
            const isUpdate = Boolean(recordId);
            const configName = BUDGET_HEAD_CONFIG[budgetHeadType]?.name || 'Record';

            let modalTitle = '';
            let modalDesc = '';

            if (variant === 'draft') {
                modalTitle = `Are you Sure you want to save this ${configName}`;
                modalDesc = '';
            } else if (variant === 'submit') {
                modalTitle = isUpdate ? `Confirm ${configName} Submit` : `Confirm ${configName} Creation`;
                modalDesc = `Please review the details before ${isUpdate ? 'submiting' : 'creating'} the ${configName}.`;
            }

            setConfirmModal({
                open: true,
                variant,
                title: modalTitle,
                description: modalDesc,
            });
            return;
        }

        executeAction(variant);
    };

    const executeAction = async (variant) => {
        setConfirmModal((prev) => ({ ...prev, open: false }));

        setSubmitting(true);
        try {
            // Get editable remarks key for current role
            const { editableRemarksKey } = getRoleRemarksStructure(role);
            const editableRemarks = allRemarks[editableRemarksKey] || '';

            const { files, ...attachmentPayload } = attachmentState.buildAttachmentPayload(); 
            const payload = integrationConfig.buildPayload({
                formData, role, remarks: editableRemarks, variant, isUpdateFlow, ...attachmentPayload,
            });
            const response = await integrationConfig.submitAction({ userId, 
                payload, 
                variant, 
                role,
                files });

            if (!response || response.error) return;

            const nextRecordId = resolveRecordId(response) || recordId;
            if (nextRecordId) {
                const nextIdStr = String(nextRecordId);
                // Reset the loaded ref so the post-submit re-fetch is allowed
                if (nextIdStr !== recordId) {
                    loadedRecordIdRef.current = '';
                }
                setRecordId(nextIdStr);
            }

            setInitialFormData(formData);
            setInitialAllRemarks(allRemarks);
            setEditingFields({});

            if (shouldFetchAudit) refetchAudit();

            const successMessage = getActionSuccessMessage({ role, variant, action });
            setResultModal({
                open: true,
                type: 'success',
                title: successMessage,
            });

        } catch (error) {
            const errorMessage = error?.response?.data?.message || error?.message || 'Submission failed.';
            setResultModal({
                open: true,
                type: 'error',
                title: errorMessage,
            });
        } finally {
            setSubmitting(false);
        }
    };

    // ── Render ────────────────────────────────────────────────────────────────
    return (
        <FormLayout
            header={isLocked ? lockedHeader : header}
            actions={isLocked ? null : (
                <ActionBar className="mx-10 mb-8">
                    {actions.map((action) => (
                        <Button
                            key={action.variant}
                            variant={action.variant === 'submit' ? 'primary' : action.variant}
                            size="md"
                            disabled={submitting || loading || (isLocked && action.variant !== 'reset')}
                            onClick={handleAction(action.variant)}
                        >
                            {action.label}
                        </Button>
                    ))}
                </ActionBar>
            )}
        >
            {/* Warning: no record id for verifier/approver */}
            {(role === 'verifier' || role === 'approver') && requiresRecordIdForReview && !recordId && (
                <FormSection columns={1}>
                    <Alert severity="warning">
                        Add <strong>?id=&lt;txnDtlId&gt;</strong> to this route to load a record for review.
                    </Alert>
                </FormSection>
            )}

            {/* Error loading record */}
            {loadError && (
                <FormSection columns={1}>
                    <Alert severity="error">{loadError}</Alert>
                </FormSection>
            )}

            {/* Loading spinner */}
            {loading && (
                <FormSection columns={1}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <CircularProgress size={20} />
                        <span>Loading record details...</span>
                    </Box>
                </FormSection>
            )}

            {isLocked ? (
                <LockedHeadView
                    visibleFields={visibleFields}
                    formData={formData}
                    allRemarks={allRemarks}
                    attachmentState={attachmentState}
                    role={role}
                    recordStatus={recordStatus}
                />
            ) : (
                <>
                    {/* Form fields */}
                    <FormSection columns={2}>
                        {visibleFields.map((field) => {
                            const inputType = getInputType({ field, role, editingFields });
                            const isLockedForUpdate = isUpdateFlow && updateReadonlyFields.includes(field.id);
                            const lockedInputType = field.type === 'dropdown'
                                ? 'readonlyDropdown'
                                : field.type === 'textarea'
                                    ? 'readonlyTextarea'
                                    : 'readonly';
                            const effectiveInputType = isLockedForUpdate ? lockedInputType : inputType;
                            const isReadonly =
                                effectiveInputType === 'readonly' ||
                                effectiveInputType === 'readonlyDropdown' ||
                                effectiveInputType === 'readonlyTextarea';
                            const editable = isLocked ? false : isFieldEditable({ field, role, editingFields });
                            const fieldError = errors[field.id];
                            const disabledByConfig = Boolean(field.disabled);

                            return (
                                <InputField
                                    key={field.id}
                                    id={field.id}
                                    type={effectiveInputType}
                                    label={field.label}
                                    placeholder={field.placeholder}
                                    value={formData[field.id] || ''}
                                    onChange={
                                        isLocked || isLockedForUpdate || (isReadonly && !editable)
                                            ? undefined
                                            : handleFieldChange(field.id)
                                    }
                                    options={field.options}
                                    required={field.required}
                                    digitLimit={field.digitLimit}
                                    error={Boolean(fieldError)}
                                    helperText={fieldError || field.helperText}
                                    disabled={
                                        loading ||
                                        submitting ||
                                        isLocked ||
                                        isLockedForUpdate ||
                                        disabledByConfig ||
                                        (isReadonly && field.type !== 'radio' && field.type !== 'switch')
                                    }
                                    editable={isLockedForUpdate ? false : editable}
                                    onEdit={handleEditToggle(field.id)}
                                    {...(field.props || {})}
                                />
                            );
                        })}
                    </FormSection>

                    {/* Remarks section — role-based display */}
                    {(() => {
                        const { remarks: remarksStructure } = getRoleRemarksStructure(role);
                        return (
                            <>
                                {remarksStructure.map((remark) => {
                                    const value = allRemarks[remark.key] || '';
                                    
                                    // Show editable remarks always
                                    if (remark.isEditable) {
                                        const config = BUDGET_HEAD_REMARKS[role];
                                        return (
                                            <FormSection columns={1} key={remark.key}>
                                                <InputField
                                                    type="textarea"
                                                    label={remark.label}
                                                    placeholder={config.placeholder}
                                                    value={value}
                                                    onChange={(newValue) => 
                                                        setAllRemarks((prev) => ({ ...prev, [remark.key]: newValue }))
                                                    }
                                                    required={config.required}
                                                    disabled={isLocked}
                                                    fullWidth
                                                    inputProps={{ maxLength: config.maxLength }}
                                                />
                                            </FormSection>
                                        );
                                    }
                                    
                                    // Show readonly remarks only if they have content
                                    if (value.trim()) {
                                        return (
                                            <FormSection columns={1} key={remark.key}>
                                                <InputField
                                                    type="readonlyTextarea"
                                                    label={remark.label}
                                                    value={value}
                                                    disabled={true}
                                                    fullWidth
                                                />
                                            </FormSection>
                                        );
                                    }

                                    return null;
                                })}
                            </>
                        );
                    })()}
                </>
            )}

            {!isLocked && (
                <FormSection columns={1}>
                    <AttachmentSection
                        state={attachmentState}
                        disabled={isLocked}
                    />
                </FormSection>
            )}
            
            {/* Audit trail */}
            {shouldFetchAudit && (
                <div className='px-10'>
                    <div>
                        <AuditTrailTable
                            entries={auditEntries}
                            loading={auditLoading}
                            error={auditError}
                            title={"Audit Trail"}
                        />
                    </div>
                </div>
            )}

            {/* Confirmation Modal */}
            <Modal
                open={confirmModal?.open}
                onClose={() => setConfirmModal({ ...confirmModal, open: false })}
                type="confirm"
                title={confirmModal.title}
                description={confirmModal.description}
                actions={[
                    { label: 'Cancel', variant: 'secondary', onClick: () => setConfirmModal({ ...confirmModal, open: false }) },
                    { label: 'Confirm', variant: 'primary', onClick: () => executeAction(confirmModal.variant) }
                ]}
            />

            {/* Result Modal — success / error after submission */}
            <Modal
                open={resultModal.open}
                onClose={() => {
                    setResultModal((prev) => ({ ...prev, open: false }));
                    if (resultModal.type === 'success') navigate(-1);
                }}
                type={resultModal.type}
                title={resultModal.title}
                size="md"
                disableBackdropClose
                actions={[
                    {
                        label: 'OK',
                        variant: 'primary',
                        onClick: () => {
                            setResultModal((prev) => ({ ...prev, open: false }));
                            if (resultModal.type === 'success') navigate(-1);
                        },
                    },
                ]}
            />
        </FormLayout>
    );
};

export default BudgetHeadScreen;