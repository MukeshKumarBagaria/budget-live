/**
 * FilePreviewModal.jsx
 *
 * FIX #5 — Preview works for unsaved local files:
 *   Before save, files have no server URL. We use `objectUrl` (a blob: URL
 *   created via URL.createObjectURL in handleFileSelected) to render the
 *   file locally in the iframe without needing a server round-trip.
 *
 *   Resolution order for the src to preview:
 *     1. objectUrl  — blob URL (always available for newly selected files)
 *     2. url        — server URL (available after real upload / after loadFromServer)
 *     3. null       — show "Preview not available" fallback
 *
 *   URL-type attachments always use their `url` field (external link).
 *
 *   "Open in new tab" for unsaved files uses objectUrl when url is absent,
 *   so it works too (opens the blob in a new tab).
 *
 *   Object URLs are revoked in useAttachments when the attachment is removed
 *   or upload is cancelled, to avoid memory leaks.
 */

import React, { useState, useEffect } from 'react';
import { Dialog, DialogContent, CircularProgress } from '@mui/material';
import {
    MdOutlineClose,
    MdOpenInNew,
    MdInsertDriveFile,
    MdOutlineLink,
} from 'react-icons/md';
import Button from '../../../../components/ui/Button/Button';
import { formatSize } from './useAttachments';
import Modal from '../../../../components/ui/Modal';
// Extensions that can't be previewed in an iframe
const NO_IFRAME_EXTENSIONS = [
    'zip', 'rar', '7z', 'tar', 'gz',
    'xlsx', 'xls', 'docx', 'doc', 'pptx', 'ppt',
    'exe', 'dmg', 'apk',
];

const getExtension = (fileName = '') =>
    fileName.split('.').pop()?.toLowerCase() || '';

const canPreviewInIframe = (attachment) => {
    if (attachment.type === 'url') return true;
    const ext = getExtension(attachment.fileName);
    return !NO_IFRAME_EXTENSIONS.includes(ext);
};

// ─── Component ────────────────────────────────────────────────────

const FilePreviewModal = ({ attachment, onClose }) => {
    const [iframeError, setIframeError] = useState(false);
    const [fetchedBlobUrl, setFetchedBlobUrl] = useState(null);
    const [isFetching, setIsFetching] = useState(false);

    // Reset iframe error state whenever a new attachment is opened
    useEffect(() => {
        setIframeError(false);
        setFetchedBlobUrl(null);
    }, [attachment?.localId]);

    // Fetch server URL and convert to blob URL to bypass X-Frame-Options
    useEffect(() => {
        if (!attachment?.url || attachment.url.startsWith('blob:')) {
            return; // Skip if already a blob URL or no URL
        }

        setIsFetching(true);
        const fetchFile = async () => {
            try {
                const response = await fetch(attachment.url);
                if (!response.ok) throw new Error(`HTTP ${response.status}`);
                const blob = await response.blob();
                
                // Check if it's an image
                const isImage = blob.type.startsWith('image/');
                
                if (isImage) {
                    // For images, create a data URL for proper responsive display
                    const reader = new FileReader();
                    reader.onload = (e) => {
                        const dataUrl = e.target.result;
                        const htmlContent = `<!DOCTYPE html>
                        <html>
                        <head>
                            <style>
                                * { margin: 0; padding: 0; box-sizing: border-box; }
                                body { 
                                    background: #F2F2F2;
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    height: 100vh;
                                    overflow: hidden;
                                }
                                img { 
                                    max-width: 100%; 
                                    max-height: 100vh;
                                    object-fit: contain;
                                    display: block;
                                }
                            </style>
                        </head>
                        <body>
                            <img src="${dataUrl}" alt="Preview" />
                        </body>
                        </html>`;
                        
                        const htmlBlob = new Blob([htmlContent], { type: 'text/html' });
                        const blobUrl = URL.createObjectURL(htmlBlob);
                        setFetchedBlobUrl(blobUrl);
                    };
                    reader.readAsDataURL(blob);
                } else {
                    // For PDFs and other files, use blob URL directly
                    const blobUrl = URL.createObjectURL(blob);
                    setFetchedBlobUrl(blobUrl);
                }
            } catch (error) {
                console.error('Failed to fetch file for preview:', error);
                setIframeError(true);
            } finally {
                setIsFetching(false);
            }
        };

        fetchFile();

        // Cleanup blob URL on unmount
        return () => {
            if (fetchedBlobUrl) URL.revokeObjectURL(fetchedBlobUrl);
        };
    }, [attachment?.url]);

    const open = Boolean(attachment);
    if (!open) return null;

    const isFile = attachment.type === 'file';
    const Icon = isFile ? MdInsertDriveFile : MdOutlineLink;

    // FIX #5 + NEW: Use fetched blob URL if available (bypasses X-Frame-Options)
    // Falls back to objectUrl (local files) or original URL
    const previewSrc = fetchedBlobUrl || attachment.objectUrl || attachment.url || null;
    
    // For "Open in new tab": if it's a server URL (not a blob), add ?mode=download
    // Blob URLs (starting with 'blob:') should open as-is
    const getOpenUrl = () => {
        const url = attachment.objectUrl || attachment.url;
        if (!url) return null;
        // If it's a blob URL or already has mode param, use as-is
        if (url.startsWith('blob:') || url.includes('?mode=')) return url;
        // For server URLs, append ?mode=download to trigger download on open
        if (url.startsWith('http://') || url.startsWith('https://')) {
            return `${url}${url.includes('?') ? '&' : '?'}mode=download`;
        }
        return url;
    };
    const openSrc = getOpenUrl();

    const showIframe = canPreviewInIframe(attachment) && !iframeError && Boolean(previewSrc) && !isFetching;

    return (
        <Modal
            open={open}
            onClose={onClose}
            type="basic"
            maxWidth="1200px"
            showDivider={false}
            bodySx={{ 
                padding: '16px', 
                flex: 1, 
                display: 'flex', 
                flexDirection: 'column', 
                minHeight: '75vh',
                overflow: 'hidden'
            }}
            customHeader={
                <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '16px 20px',
                    borderBottom: '1px solid #F2F2F2',
                    gap: 12,
                    flexShrink: 0,
                }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, minWidth: 0 }}>
                        <Icon style={{ fontSize: 22, color: '#1D81C9', flexShrink: 0 }} />
                        <div style={{ minWidth: 0 }}>
                            <div style={{
                                fontFamily: 'var(--font-sans)',
                                fontSize: '15px',
                                fontWeight: 600,
                                color: '#132939',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}>
                                {attachment.fileName}
                            </div>
                            <div style={{ fontSize: '12px', color: '#808080', marginTop: 2 }}>
                                {isFile
                                    ? [
                                        attachment.size ? formatSize(attachment.size) : null,
                                    ].filter(Boolean).join(' · ')
                                    : attachment.url
                                }
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
                        {openSrc && (
                            <Button
                                variant="secondary"
                                size="sm"
                                showIcon={false}
                                onClick={() => window.open(openSrc, '_blank', 'noopener,noreferrer')}
                            >
                                <MdOpenInNew style={{ marginRight: 4 }} />
                                Open in new tab
                            </Button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            style={{
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                padding: '4px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                color: '#808080',
                                fontSize: '22px',
                            }}
                            aria-label="Close preview"
                        >
                            <MdOutlineClose />
                        </button>
                    </div>
                </div>
            }
        >
            {isFetching ? (
                <div style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '12px', 
                    padding: '48px 24px', 
                    textAlign: 'center', 
                    color: '#808080', 
                    background: '#F9FAFB', 
                    borderRadius: '4px', 
                    minHeight: '75vh',
                    overflow: 'hidden'
                }}>
                    <CircularProgress size={40} />
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600, color: '#262626' }}>
                        Loading preview...
                    </div>
                </div>
            ) : showIframe ? (
                <iframe
                    className="att-preview-iframe"
                    src={previewSrc}
                    title={attachment.fileName}
                    {...(getExtension(attachment.fileName) !== 'pdf' ? { sandbox: "allow-same-origin allow-scripts allow-popups" } : {})}
                    onError={() => setIframeError(true)}
                    style={{ 
                        flex: 1, 
                        border: 'none', 
                        background: '#F2F2F2', 
                        borderRadius: '4px', 
                        minHeight: '75vh',
                        width: '100%',
                        overflow: 'hidden'
                    }}
                />
            ) : (
                <div className="att-preview-fallback" style={{ 
                    flex: 1, 
                    display: 'flex', 
                    flexDirection: 'column', 
                    alignItems: 'center', 
                    justifyContent: 'center', 
                    gap: '12px', 
                    padding: '48px 24px', 
                    textAlign: 'center', 
                    color: '#808080', 
                    background: '#F9FAFB', 
                    borderRadius: '4px', 
                    minHeight: '75vh',
                    overflow: 'hidden'
                }}>
                    <Icon className="att-preview-fallback__icon" style={{ fontSize: 48, color: '#D9D9D9' }} />
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '14px', fontWeight: 600, color: '#262626' }}>
                        Preview not available
                    </div>
                    <div style={{ fontFamily: 'var(--font-sans)', fontSize: '13px', color: '#808080', maxWidth: 360 }}>
                        {!previewSrc
                            ? 'This file has no preview URL available.'
                            : iframeError
                                ? 'The server blocked preview, but you can open it in a new tab.'
                                : 'This file type cannot be previewed directly. Please open it in a new tab.'}
                    </div>
                    {openSrc && (
                        <Button
                            variant="primary"
                            size="md"
                            showIcon={false}
                            onClick={() => window.open(openSrc, '_blank', 'noopener,noreferrer')}
                            sx={{ mt: 2 }}
                        >
                            <MdOpenInNew style={{ marginRight: 6 }} />
                            Open in new tab
                        </Button>
                    )}
                </div>
            )}
        </Modal>
    );
};

export default FilePreviewModal;
