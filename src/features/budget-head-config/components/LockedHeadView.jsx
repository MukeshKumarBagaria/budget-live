import React from 'react';
import { Alert } from '@mui/material';
import { FormSection } from '../../../components/Layout/FormLayout';
import { InputField } from '../../../components/ui/InputField';
import { SectionTitle } from '../../../components/ui/SectionTitle';
import AttachmentTable from './AttachmentSection/AttachmentTable';
import FilePreviewModal from './AttachmentSection/FilePreviewModal';
import { getRoleRemarksStructure } from '../utils/headConfig.js';

const getLockedInputType = (field) => {
    if (field.type === 'dropdown') return 'readonlyDropdown';
    if (field.type === 'textarea') return 'readonlyTextarea';
    if (field.type === 'switch') return 'switch';
    if (field.type === 'radio') return 'readonly';
    return 'readonly';
};

const getLockSeverity = (recordStatus) => {
    if (recordStatus === 4 || recordStatus === 10) return 'success';
    if (recordStatus === 7) return 'error';
    return 'info';
};

export const getLockedHeader = ({ configName, isUpdateFlow }) => ({
    title: isUpdateFlow ? `View ${configName}` : `View ${configName}`,
    subtitle: 'This record is in a read-only workflow stage.',
});

const getLockedMessage = (role, status) => {
    if (status === 4 || status === 10) {
        return 'This record has been approved and is now locked for further edits.';
    }
    if (status === 7) {
        return 'This record has been rejected and is now locked for further edits.';
    }

    const labels = {
        1: 'Draft',
        2: 'Pending Verification',
        3: 'Pending Approval',
        4: 'Approved',
        5: 'Returned to Creator',
        6: 'Returned to Verifier',
        8: 'Pending Verification (Update)',
        9: 'Pending Approval (Update)',
        10: 'Approved',
        11: 'Returned to Creator (Update)',
        12: 'Returned to Verifier (Update)',
    };
    const statusLabel = labels[status] ? `"${labels[status]}"` : `status ${status}`;

    if (role === 'creator') {
        return `This record is currently ${statusLabel} and cannot be edited by the creator at this stage.`;
    }
    if (role === 'verifier') {
        return `This record is currently ${statusLabel} and is not in the verifier's queue.`;
    }
    if (role === 'approver') {
        return `This record is currently ${statusLabel} and is not in the approver's queue.`;
    }
    return `This record cannot be edited at this stage (${statusLabel}).`;
};

const LockedHeadView = ({
    visibleFields,
    formData,
    allRemarks,
    attachmentState,
    role,
    recordStatus,
}) => {
    const attachments = attachmentState?.attachments || [];
    const lockMessage = getLockedMessage(role, recordStatus);

    return (
        <>
            {lockMessage && (
                <FormSection columns={1}>
                    <Alert severity={getLockSeverity(recordStatus)} sx={{ fontSize: '13px' }}>
                        {lockMessage}
                    </Alert>
                </FormSection>
            )}

            <FormSection columns={2}>
                {visibleFields.map((field) => (
                    <InputField
                        key={field.id}
                        id={field.id}
                        type={getLockedInputType(field)}
                        label={field.label}
                        placeholder={field.placeholder}
                        value={formData[field.id] || ''}
                        options={field.options}
                        required={field.required}
                        digitLimit={field.digitLimit}
                        helperText={field.helperText}
                        disabled={true}
                        editable={false}
                        {...(field.props || {})}
                    />
                ))}
            </FormSection>

            {/* Remarks section — all remarks displayed as readonly */}
            {(() => {
                const { remarks: remarksStructure } = getRoleRemarksStructure(role);
                return (
                    <>
                        {remarksStructure.map((remark) => {
                            const value = allRemarks?.[remark.key] || '';
                            // Show only remarks that have content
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

            {attachments.length > 0 && (
                <>
                    <SectionTitle
                        title="Attachments"
                        sx={{ px: '40px', boxSizing: 'border-box' }}
                    />
                    <div style={{ padding: '8px 40px 0', marginBottom: '28px' }}>
                        <AttachmentTable
                            attachments={attachments}
                            onView={(att) => attachmentState?.setViewItem?.(att)}
                            onDelete={() => {}}
                            showDelete={false}
                        />
                    </div>
                </>
            )}

            <FilePreviewModal
                attachment={attachmentState?.viewItem}
                onClose={() => attachmentState?.setViewItem?.(null)}
            />
        </>
    );
};

export default LockedHeadView;
