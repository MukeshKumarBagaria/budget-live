/**
 * AttachmentSection.jsx
 * src/features/budget-head-config/components/AttachmentSection/AttachmentSection.jsx
 *
 * Drop-in attachment panel for BudgetHeadScreen.
 * Place this just below the RemarkField in BudgetHeadScreen.jsx.
 *
 * ─── Usage in BudgetHeadScreen ────────────────────────────────────
 *
 *   import AttachmentSection from '../AttachmentSection';
 *   import { useAttachments } from '../AttachmentSection/useAttachments';
 *
 *   // Inside BudgetHeadScreen component:
 *   const attachmentState = useAttachments();
 *
 *   // Merge into payload in executeAction:
 *   const attachmentPayload = attachmentState.buildAttachmentPayload();
 *   const payload = { ...formPayload, ...attachmentPayload };
 *
 *   // After fetchById, load server files:
 *   attachmentState.loadFromServer(record.files, import.meta.env.VITE_API_BASE_URL);
 *
 *   // In JSX (after RemarkField):
 *   <FormSection columns={1}>
 *     <AttachmentSection state={attachmentState} disabled={isLocked} />
 *   </FormSection>
 *
 * ─── Props ────────────────────────────────────────────────────────
 * @param {object}  state     — returned by useAttachments()
 * @param {boolean} [disabled=false] — locks the entire panel (approved/locked records)
 */

import React from 'react';
import {
    MdOutlineUploadFile,
    MdOutlineLink,
} from 'react-icons/md';
import { SectionTitle } from '../../../../components/ui/SectionTitle';
import Modal from '../../../../components/ui/Modal/Modal';
import UploadFileTab    from './UploadFileTab';
import AttachURLTab     from './AttachURLTab';
import AttachmentTable  from './AttachmentTable';
import FilePreviewModal from './FilePreviewModal';
import './AttachmentSection.css';

// ─── Tab pill ─────────────────────────────────────────────────────

const TabPill = ({ id, label, icon: Icon, active, onClick, disabled }) => (
    <button
        type="button"
        className={`attachment-tab ${active ? 'attachment-tab--active' : ''}`}
        onClick={() => !disabled && onClick(id)}
        disabled={disabled}
        aria-selected={active}
        role="tab"
    >
        <Icon className="attachment-tab__icon" />
        {label}
    </button>
);

// ─── Main component ───────────────────────────────────────────────

const AttachmentSection = ({ state, disabled = false }) => {
    const {
        // Tab
        activeTab, setActiveTab,
        // Upload
        pendingFile,
        handleFileSelected,
        cancelPendingFile,
        retryUpload,
        addPendingFileToTable,
        // URL
        docUrl, setDocUrl,
        displayName, setDisplayName,
        addUrl,
        // Table
        attachments,
        removeAttachment,
        // View
        viewItem, setViewItem,
        // Delete confirm modal
        deleteTarget, setDeleteTarget,
    } = state;

    const tabs = [
        { id: 'upload', label: 'Upload File', icon: MdOutlineUploadFile },
        { id: 'url',    label: 'Attach URL',  icon: MdOutlineLink       },
    ];

    return (
        <div className="attachment-section">
            {/* ── Section title ── */}
            <SectionTitle title="Attachments" />

            {/* ── Tab bar ── */}
            <div
                role="tablist"
                aria-label="Attachment type"
                className="attachment-tabs"
                style={{ marginBottom: 20 }}
            >
                {tabs.map((tab) => (
                    <TabPill
                        key={tab.id}
                        {...tab}
                        active={activeTab === tab.id}
                        onClick={setActiveTab}
                        disabled={disabled}
                    />
                ))}
            </div>

            {/* ── Tab panels ── */}
            <div >
                {activeTab === 'upload' && (
                    <UploadFileTab
                        pendingFile={pendingFile}
                        onFileSelected={handleFileSelected}
                        onCancel={cancelPendingFile}
                        onRetry={retryUpload}
                        onAdd={addPendingFileToTable}
                        onView={() => pendingFile && setViewItem({
                            ...pendingFile,
                            type: 'file',
                            url: pendingFile.url || null,
                        })}
                    />
                )}

                {activeTab === 'url' && (
                    <AttachURLTab
                        docUrl={docUrl}
                        setDocUrl={setDocUrl}
                        displayName={displayName}
                        setDisplayName={setDisplayName}
                        onAdd={addUrl}
                    />
                )}
            </div>

            {/* ── Attachment table ── */}
            <AttachmentTable
                attachments={attachments}
                onView={(att) => setViewItem(att)}
                onDelete={(localId) => {
                    if (disabled) return;
                    // Show confirm modal before deleting
                    setDeleteTarget(localId);
                }}
            />

            {/* ── View / Preview modal ── */}
            <FilePreviewModal
                attachment={viewItem}
                onClose={() => setViewItem(null)}
            />

            {/* ── Delete confirm modal ── */}
            <Modal
                open={Boolean(deleteTarget)}
                onClose={() => setDeleteTarget(null)}
                type="delete"
                title="Remove Attachment"
                description="Are you sure you want to remove this attachment? This action cannot be undone after saving."
                actions={[
                    {
                        label:   'Cancel',
                        variant: 'secondary',
                        onClick: () => setDeleteTarget(null),
                    },
                    {
                        label:   'Remove',
                        variant: 'delete',
                        onClick: () => removeAttachment(deleteTarget),
                    },
                ]}
            />
        </div>
    );
};

export default AttachmentSection;
