/**
 * UploadFileTab.jsx
 *
 * FIX #3 — Drag-and-drop reliability:
 *   Root cause: the hidden <input type="file"> with position:absolute + inset:0
 *   was intercepting dragover/drop events before they reached the div's handlers.
 *   The browser was firing the drop on the INPUT element, not the div,
 *   so the div's onDrop never ran — which caused the intermittent failure.
 *
 *   Fix: set the hidden input to display:none. Drag events now reliably
 *   reach the div. The input is triggered programmatically on click/keydown
 *   and from the "Select File" button — this is unaffected by display:none.
 *
 *   Also added dragenter handler so isDragOver activates the moment
 *   the user enters the zone (not just on dragover's repeated fires).
 */

import React, { useRef, useState, useCallback } from 'react';
import {
    MdInsertDriveFile,
    MdClose,
    MdDeleteOutline,
    MdErrorOutline,
    MdRefresh,
    MdOutlineVisibility,
    MdAddCircleOutline,
} from 'react-icons/md';
import { IoCloudUploadOutline } from 'react-icons/io5';
import { FaRegFile } from 'react-icons/fa6';
import Button from '../../../../components/ui/Button/Button';
import { formatSize } from './useAttachments';

// ─── Pending file row ─────────────────────────────────────────────

const PendingFileRow = ({ pendingFile, onCancel, onRetry, onView }) => {
    const { fileName, size, status, progress } = pendingFile;

    return (
        <div className="pending-file-area">
            <div className="pending-file-row">
                <div className="pending-file-row__main">
                    <MdInsertDriveFile className="pending-file-row__icon" />
                    <div className="pending-file-row__info">
                        <span className="pending-file-row__name" title={fileName}>{fileName}</span>
                        {status === 'success' && (
                            <span className="pending-file-row__size">{formatSize(size)}</span>
                        )}
                    </div>
                </div>

                {status === 'uploading' && (
                    <div className="pending-file-row__details">
                        <div className="pending-file-row__progress-top">
                            <span className="pending-file-row__progress-text">
                                Uploading · {formatSize((progress / 100) * size)} of {formatSize(size)}
                            </span>
                            <button
                                type="button"
                                className="pending-file-row__cancel"
                                onClick={onCancel}
                                aria-label="Cancel upload"
                            >
                                <MdClose />
                            </button>
                        </div>
                        <div className="pending-file-row__progress-bar-wrap">
                            <div
                                className="pending-file-row__progress-bar"
                                style={{ width: `${progress}%` }}
                            />
                        </div>
                    </div>
                )}

                {status === 'error' && (
                    <div className="pending-file-row__details pending-file-row__error-row">
                        <span className="pending-file-row__error-badge">
                            <MdErrorOutline />
                            {pendingFile.errorMessage || 'Failed to upload'}
                        </span>
                        <div className="pending-file-row__icon-group">
                            <button
                                type="button"
                                className="pending-file-row__icon-btn"
                                onClick={onRetry}
                                title="Retry upload"
                            >
                                <MdRefresh />
                            </button>
                            <button
                                type="button"
                                className="pending-file-row__icon-btn pending-file-row__icon-btn--delete"
                                onClick={onCancel}
                                title="Remove"
                            >
                                <MdDeleteOutline />
                            </button>
                        </div>
                    </div>
                )}

                {status === 'success' && (
                    <div className="pending-file-row__details pending-file-row__actions">
                        <span className="pending-file-row__status-badge">Uploaded</span>
                        <div className="pending-file-row__icon-group">
                            <button
                                type="button"
                                className="pending-file-row__icon-btn"
                                onClick={onView}
                                title="View file"
                            >
                                <MdOutlineVisibility />
                            </button>
                            <button
                                type="button"
                                className="pending-file-row__icon-btn pending-file-row__icon-btn--delete"
                                onClick={onCancel}
                                title="Remove"
                            >
                                <MdDeleteOutline />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

// ─── Main component ───────────────────────────────────────────────

const UploadFileTab = ({ pendingFile, onFileSelected, onCancel, onRetry, onAdd, onView }) => {
    const fileInputRef    = useRef(null);
    const selectInputRef  = useRef(null);
    const [isDragOver, setIsDragOver] = useState(false);

    // FIX #3: reliable drag-drop handlers on the div itself
    const handleDragEnter = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    }, []);

    const handleDragOver = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(true);
    }, []);

    const handleDragLeave = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        // Only clear if leaving the dropzone entirely (not entering a child)
        if (!e.currentTarget.contains(e.relatedTarget)) {
            setIsDragOver(false);
        }
    }, []);

    const handleDrop = useCallback((e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragOver(false);
        const file = e.dataTransfer.files?.[0];
        if (file) onFileSelected(file);
    }, [onFileSelected]);

    const handleInputChange = useCallback((e) => {
        const file = e.target.files?.[0];
        if (file) onFileSelected(file);
        e.target.value = ''; // reset so same file can be re-selected
    }, [onFileSelected]);

    const handleDropzoneClick = useCallback(() => {
        fileInputRef.current?.click();
    }, []);

    const canAdd = pendingFile?.status === 'success';

    return (
        <div className="upload-tab mb-7">
            {/* ── Left: drop zone OR pending file ── */}
            <div>
                {!pendingFile ? (
                    <div
                        className={`dropzone ${isDragOver ? 'dropzone--over' : ''}`}
                        onDragEnter={handleDragEnter}
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={handleDropzoneClick}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
                        aria-label="Drag and drop to upload, or click to select a file"
                    >
                        <div className="dropzone__icon-row">
                            <IoCloudUploadOutline />
                            <span className="dropzone__label">Drag and drop to upload</span>
                        </div>
                        {/* <span className="dropzone__sublabel">JPG, PNG, and PDF</span> */}
                        {/* FIX #3: display:none — no longer intercepts drag events */}
                        <input
                            ref={fileInputRef}
                            type="file"
                            className="dropzone__input"
                            onChange={handleInputChange}
                            aria-hidden="true"
                            tabIndex={-1}
                            accept=".jpg,.jpeg,.png,.pdf"
                        />
                    </div>
                ) : (
                    <PendingFileRow
                        pendingFile={pendingFile}
                        onCancel={onCancel}
                        onRetry={onRetry}
                        onView={onView}
                    />
                )}
            </div>

            {/* ── Right: buttons ── */}
            <div className="upload-tab__actions">
                {/* Separate hidden input for the Select File button */}
                <input
                    type="file"
                    style={{ display: 'none' }}
                    ref={selectInputRef}
                    onChange={handleInputChange}
                />
                <Button
                    variant="secondary"
                    icon={FaRegFile}
                    onClick={() => selectInputRef.current?.click()}
                >
                    Select File
                </Button>
                <Button
                    variant="primary"
                    icon={MdAddCircleOutline}
                    disabled={!canAdd}
                    onClick={onAdd}
                    sx={{ width: '100%', justifyContent: 'center' }}
                >
                    Add
                </Button>
            </div>
        </div>
    );
};

export default UploadFileTab;
