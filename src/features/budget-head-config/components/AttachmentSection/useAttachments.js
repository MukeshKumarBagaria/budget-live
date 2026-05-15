/**
 * useAttachments.js
 * src/features/budget-head-config/components/AttachmentSection/useAttachments.js
 *
 * ─── Attachment shape ─────────────────────────────────────────────
 *   {
 *     localId:    string,           // simple counter-based local key (NOT uuid — uuid comes from backend)
 *     type:       'file' | 'url',
 *     fileName:   string,
 *     size:       number | null,    // bytes (files only)
 *     url:        string,           // server download path or external URL
 *     objectUrl:  string | null,    // FIX #5: blob URL for previewing unsaved local files
 *     serverId:   number | null,    // FIX #6: id assigned by backend (null until saved)
 *   }
 *
 * ─── FIX #6 — UUID / ID notes ────────────────────────────────────
 *   • localId is a simple local counter string used only as React key
 *     and for identifying rows to delete before saving.  It is NOT
 *     sent to the backend.
 *   • serverId is null for newly added items and is populated only
 *     when the backend returns it (file upload response, or after
 *     the parent form is saved).
 *   • For URL attachments serverId will always be null client-side;
 *     the backend assigns an id after save.
 *
 * ─── FIX #8 — How the backend expects attachments ─────────────────
 *   Call buildAttachmentPayload() and merge into your POST/PUT body:
 *
 *   {
 *     // IDs of files already uploaded to /file/upload endpoint
 *     attachmentIds: [42, 17],            // number[] or null if none
 *
 *     // URL-type attachments (backend stores them and assigns ids)
 *     urlAttachments: [
 *       { url: "https://...", displayName: "Sanction Order" }
 *     ]                                   // or null if none
 *   }
 *
 *   File upload endpoint (called inside handleFileSelected):
 *     POST /file/upload
 *     Content-Type: multipart/form-data
 *     Body field: file  (the File object)
 *     Response: { id: number, fileName: string, size: number, url: string }
 *
 *   The returned `id` becomes serverId and goes into attachmentIds[].
 */

import { useState, useCallback, useRef } from 'react';

// ─── Helpers ──────────────────────────────────────────────────────

// FIX #6: simple local counter — NOT a uuid. Backend owns ids.
let _idCounter = 0;
const localKey = () => `att-local-${++_idCounter}`;

/** Format bytes → "25 KB", "1.2 MB" etc. */
export const formatSize = (bytes) => {
    if (!bytes && bytes !== 0) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

/**
 * Helper to construct a proper URL without double slashes
 * @param {string} apiBaseUrl - Base API URL (e.g., 'http://localhost:8080')
 * @param {string} filePath - File path (e.g., '/file/download/37')
 * @param {string} mode - 'view' or 'download' - controls server response behavior
 */
const buildFileUrl = (apiBaseUrl, filePath, mode = 'view') => {
    if (!apiBaseUrl || !filePath) return filePath || '';
    
    // Remove trailing slash from base URL
    const cleanBase = apiBaseUrl.replace(/\/$/, '');
    // Ensure file path starts with /
    const cleanPath = filePath.startsWith('/') ? filePath : `/${filePath}`;
    
    // Add mode query parameter (view = open in browser, download = trigger download)
    const modeParam = mode ? `?mode=${mode}` : '';
    
    return `${cleanBase}${cleanPath}${modeParam}`;
};

/**
 * Normalise a server-returned file object into our internal shape.
 * For file-type attachments from the server, the URL will be constructed
 * with ?mode=view to display in browser (PDFs, images) instead of downloading.
 */
export const normaliseServerAttachment = (item, apiBaseUrl, type = 'file') => {
    return {
        localId:   `server-${type}-${item.id}`, 
        serverId:  item.id,
        type:      type,
        // Files use 'fileName', URLs use 'displayName'
        fileName:  type === 'file' ? item.fileName : (item.displayName || item.url),
        size:      item.size || null,
        // Files need the API base prefix + ?mode=view for viewing in browser
        // URLs are usually absolute and don't need modification
        url:       type === 'file' ? buildFileUrl(apiBaseUrl, item.url, 'view') : item.url,
        objectUrl: null, 
    };
};

// ─── Hook ─────────────────────────────────────────────────────────

export function useAttachments(initialAttachments = []) {
    // ── Active tab ──────────────────────────────────────────────────
    const [activeTab, setActiveTab] = useState('upload');

    // ── Committed attachment list ───────────────────────────────────
    const [attachments, setAttachments] = useState(() =>
        initialAttachments.map((item) => normaliseServerAttachment(item))
    );

    // ── Pending file ────────────────────────────────────────────────
    const [pendingFile, setPendingFile] = useState(null);
    // shape: { localId, file, fileName, size, status, progress, serverId, errorMessage, objectUrl }

    // ── URL tab fields ──────────────────────────────────────────────
    const [docUrl, setDocUrl]           = useState('');
    const [displayName, setDisplayName] = useState('');

    // ── View modal ──────────────────────────────────────────────────
    const [viewItem, setViewItem]       = useState(null);

    // ── Delete confirm ──────────────────────────────────────────────
    const [deleteTarget, setDeleteTarget] = useState(null);

    // ── Track blob URLs for cleanup ─────────────────────────────────
    const objectUrlsRef = useRef(new Set());

    const registerObjectUrl = (url) => {
        if (url) objectUrlsRef.current.add(url);
        return url;
    };

    const revokeObjectUrl = (url) => {
        if (url && objectUrlsRef.current.has(url)) {
            URL.revokeObjectURL(url);
            objectUrlsRef.current.delete(url);
        }
    };

    // ─── Upload file tab ────────────────────────────────────────────

    /**
     * Called when a file is dropped or selected via file input.
     *
     * FIX #4 — Progress delay:
     *   The previous implementation used setInterval with random increments
     *   which caused artificial/fake delays. The progress bar is real only
     *   when you use XMLHttpRequest with onprogress. With fetch() there is
     *   no upload progress event — you get 0 then 100 instantly.
     *   RECOMMENDATION: Use XMLHttpRequest for real progress, or skip the
     *   progress bar entirely and show a spinner until the response comes back.
     *
     *   Below is the REAL implementation stub using fetch().
     *   Replace the TODO block with your actual endpoint.
     *   The progress bar will jump 0→100 immediately (genuine behaviour for
     *   fetch-based uploads). For true incremental progress use XHR instead.
     *
     * FIX #5 — Object URL for preview before save:
     *   We create a blob URL immediately so the preview modal works even
     *   before the file is saved to the server.
     */
    const handleFileSelected = useCallback(async (file) => {
        if (!file) return;

        // 1. Single file max size: 50MB
        if (file.size > 50 * 1024 * 1024) {
            setPendingFile({
                localId:      localKey(),
                file,
                fileName:     file.name,
                size:         file.size,
                status:       'error',
                progress:     0,
                serverId:     null,
                errorMessage: 'File size must not exceed 50 MB.',
                objectUrl:    null,
            });
            return;
        }

        // 2. Total attachments size max: 100MB
        const currentTotalSize = attachments
            .filter((a) => a.type === 'file')
            .reduce((sum, a) => sum + (a.size || 0), 0);
            
        if (currentTotalSize + file.size > 100 * 1024 * 1024) {
            setPendingFile({
                localId:      localKey(),
                file,
                fileName:     file.name,
                size:         file.size,
                status:       'error',
                progress:     0,
                serverId:     null,
                errorMessage: `Total upload size cannot exceed 100 MB. (Current: ${formatSize(currentTotalSize)})`,
                objectUrl:    null,
            });
            return;
        }

        // FIX #5: create blob URL immediately for local preview
        const objectUrl = registerObjectUrl(URL.createObjectURL(file));

        const pending = {
            localId:      localKey(),
            file,
            fileName:     file.name,
            size:         file.size,
            status:       'uploading',
            progress:     0,
            serverId:     null,
            errorMessage: null,
            objectUrl,          // blob URL — available instantly, no server needed
        };
        setPendingFile(pending);

        // ── Real upload via fetch ─────────────────────────────────────
        // TODO: replace with your actual upload endpoint.
        // When ready, remove the simulation block below and uncomment this:
        //
        // try {
        //     const formData = new FormData();
        //     formData.append('file', file);
        //     const res = await fetch('/file/upload', { method: 'POST', body: formData });
        //     if (!res.ok) throw new Error(`Server error ${res.status}`);
        //     const data = await res.json();
        //     // data: { id, fileName, size, url }
        //     setPendingFile((prev) =>
        //         prev?.localId === pending.localId
        //             ? { ...prev, status: 'success', progress: 100, serverId: data.id }
        //             : prev
        //     );
        // } catch (err) {
        //     setPendingFile((prev) =>
        //         prev?.localId === pending.localId
        //             ? { ...prev, status: 'error', progress: 0, errorMessage: err.message || 'Upload failed.' }
        //             : prev
        //     );
        // }

        // ── Simulation (remove when real API is wired) ────────────────
        // FIX #4: The delay IS artificial. Kept only for visual testing.
        // Progress jumps are random and not tied to actual bytes transferred.
        // This will be replaced by real XHR/fetch progress events.
        let progress = 0;
        const interval = setInterval(() => {
            progress += Math.random() * 25;
            if (progress >= 100) {
                clearInterval(interval);
                const success = true; // always succeed in simulation
                setPendingFile((prev) =>
                    prev?.localId === pending.localId
                        ? {
                              ...prev,
                              status:       success ? 'success' : 'error',
                              progress:     100,
                              serverId:     success ? null : null, // backend will provide real id
                              errorMessage: success ? null : 'Upload failed. Please try again.',
                          }
                        : prev
                );
            } else {
                setPendingFile((prev) =>
                    prev?.localId === pending.localId
                        ? { ...prev, progress: Math.min(progress, 95) }
                        : prev
                );
            }
        }, 350);
    }, [attachments]);

    const cancelPendingFile = useCallback(() => {
        if (pendingFile?.objectUrl) revokeObjectUrl(pendingFile.objectUrl);
        setPendingFile(null);
    }, [pendingFile]);

    const retryUpload = useCallback(() => {
        if (!pendingFile?.file) return;
        if (pendingFile?.objectUrl) revokeObjectUrl(pendingFile.objectUrl);
        handleFileSelected(pendingFile.file);
    }, [pendingFile, handleFileSelected]);

    /**
     * Commit the successfully uploaded pending file to the table.
     * FIX #5: objectUrl is carried over so View works before save.
     * FIX #6: serverId will be null if using simulation; real upload fills it.
     */
const addPendingFileToTable = useCallback(() => {
        if (!pendingFile || pendingFile.status !== 'success') return;

        const attachment = {
            localId:   pendingFile.localId,
            type:      'file',
            fileName:  pendingFile.fileName,
            size:      pendingFile.size,
            url:       pendingFile.serverId ? `/file/download/${pendingFile.serverId}` : null,
            objectUrl: pendingFile.objectUrl,
            serverId:  pendingFile.serverId,
            file:      pendingFile.file, // ✅ FIX: Keep the raw File object for FormData submission
        };
        setAttachments((prev) => [...prev, attachment]);
        setPendingFile(null);
    }, [pendingFile]);

    // ─── URL tab ────────────────────────────────────────────────────

    /**
     * FIX #7: validation logic fixed.
     * addUrl is only called from handleAttach in AttachURLTab AFTER
     * the local validation check passes. The hook itself does the guard
     * too (defensive), but the touched/error state lives in the tab component.
     */
    const addUrl = useCallback(() => {
        const trimmedUrl = docUrl.trim();
        if (!trimmedUrl) return;

        const attachment = {
            localId:   localKey(),
            type:      'url',
            fileName:  displayName.trim() || trimmedUrl,
            size:      null,
            url:       trimmedUrl,
            objectUrl: null,
            serverId:  null,  // FIX #6: backend assigns id after save
        };
        setAttachments((prev) => [...prev, attachment]);
        setDocUrl('');
        setDisplayName('');
    }, [docUrl, displayName]);

    // ─── Table actions ───────────────────────────────────────────────

    const removeAttachment = useCallback((localId) => {
        setAttachments((prev) => {
            const target = prev.find((a) => a.localId === localId);
            if (target?.objectUrl) revokeObjectUrl(target.objectUrl);
            return prev.filter((a) => a.localId !== localId);
        });
        setDeleteTarget(null);
    }, []);

    // ─── Payload builder ─────────────────────────────────────────────

    /**
     * FIX #8 — Backend payload shape:
     *
     *   attachmentIds:  number[]  — serverIds of uploaded files
     *   urlAttachments: { url: string, displayName: string }[]
     *
     * Files that have no serverId yet (simulation / unsaved) are skipped
     * from attachmentIds. In production all files should have a serverId
     * from the upload response before the form is submitted.
     */
const buildAttachmentPayload = useCallback(() => {
    // 1. Capture the raw File objects for the multi-part request
    const rawFiles = attachments
        .filter((a) => a.type === 'file' && a.file) 
        .map((a) => a.file);

    const fileIds = attachments
        .filter((a) => a.type === 'file' && a.serverId)
        .map((a) => a.serverId);

    const urlLinks = attachments
        .filter((a) => a.type === 'url')
        .map((a) => ({ url: a.url, displayName: a.fileName }));

    return {
        files: rawFiles, // ✅ CRITICAL: This must be returned
        attachmentIds: fileIds.length > 0 ? fileIds : null,
        urls: urlLinks.length > 0 ? urlLinks : null,
    };
}, [attachments]);

    // ─── Sync from server ────────────────────────────────────────────

 const loadFromServer = useCallback((files = [], urls = [], apiBaseUrl = '') => {
    const normalisedFiles = (files || []).map(f => 
        normaliseServerAttachment(f, apiBaseUrl, 'file')
    );
    
    const normalisedUrls = (urls || []).map(u => 
        normaliseServerAttachment(u, apiBaseUrl, 'url')
    );

    setAttachments([...normalisedFiles, ...normalisedUrls]);
}, []);

    return {
        activeTab, setActiveTab,
        pendingFile,
        handleFileSelected,
        cancelPendingFile,
        retryUpload,
        addPendingFileToTable,
        docUrl, setDocUrl,
        displayName, setDisplayName,
        addUrl,
        attachments,
        removeAttachment,
        viewItem, setViewItem,
        deleteTarget, setDeleteTarget,
        buildAttachmentPayload,
        loadFromServer,
        formatSize,
    };
}
