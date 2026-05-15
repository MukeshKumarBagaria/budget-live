import apiClient from '../services/apiClient.js';

export const WORKLIST_HEADS = [
    {
        id: 'demand-head',
        label: 'Demand Number',
        noun: 'Demand',
        headName: 'Demand No',
        apiType: 'valueset',
        createPath: '/demand-master/create',
        verifyPath: '/demand-master/verify',
        approvePath: '/demand-master/approve',
    },
    {
        id: 'major-head',
        label: 'Major Head',
        noun: 'Major Head',
        headName: 'Major Head',
        apiType: 'valueset',
        createPath: '/major-head-master/create',
        verifyPath: '/major-head-master/verify',
        approvePath: '/major-head-master/approve',
    },
    {
        id: 'sub-major-head',
        label: 'Sub Major Head',
        noun: 'Sub Major Head',
        headName: 'Sub Major Head',
        apiType: 'valueset',
        createPath: '/sub-major-head-master/create',
        verifyPath: '/sub-major-head-master/verify',
        approvePath: '/sub-major-head-master/approve',
    },
    {
        id: 'minor-head',
        label: 'Minor Head',
        noun: 'Minor Head',
        headName: 'Minor Head',
        apiType: 'valueset',
        createPath: '/minor-head-master/create',
        verifyPath: '/minor-head-master/verify',
        approvePath: '/minor-head-master/approve',
    },
    {
        id: 'segment-code',
        label: 'Segment Code',
        noun: 'Segment Code',
        headName: 'Segment Code',
        apiType: 'valueset',
        createPath: '/segment-code-master/create',
        verifyPath: '/segment-code-master/verify',
        approvePath: '/segment-code-master/approve',
    },
    {
        id: 'object-code',
        label: 'Object Code',
        noun: 'Object Code',
        headName: 'Object Head',
        apiType: 'valueset',
        createPath: '/object-code-master/create',
        verifyPath: '/object-code-master/verify',
        approvePath: '/object-code-master/approve',
    },
        {
        id: 'detail-head',
        label: 'Detail Head',
        noun: 'Detail Head',
        headName: 'Detail Head',
        apiType: 'valueset',
        createPath: '/detail-head-master/create',
        verifyPath: '/detail-head-master/verify',
        approvePath: '/detail-head-master/approve',
    },
    {
        id: 'book-no',
        label: 'Book Number',
        noun: 'Book No',
        headName: null,
        apiType: 'bookNo',
        createPath: '/book-no-master/create',
        verifyPath: '/book-no-master/verify',
        approvePath: '/book-no-master/approve',
    },
];

// ─── Status numeric codes ─────────────────────────────────────────────────────
//
// ===== CREATE / UPDATE (same action names; stage differs by status code) =====
//  1  = SAVE_DRAFT
//  2  = SUBMIT_VERIFIER
//  3  = SUBMIT_APPROVER
//  4  = APPROVE
//  5  = RETURN_CREATOR
//  6  = RETURN_VERIFIER
//
// ===== COMMON =====
//  7  = REJECT
//
// ===== UPDATE QUEUE (same action strings as above) =====
//  8  = SUBMIT_VERIFIER
//  9  = SUBMIT_APPROVER
// 10  = APPROVE
// 11  = RETURN_CREATOR
// 12  = RETURN_VERIFIER
//
// null/undefined = defaults to 1 (draft)

export const STATUS_LABELS = {
    1:  'Draft',
    2:  'Pending Verification',
    3:  'Pending Approval',
    4:  'Approved',
    5:  'Returned to Creator',
    6:  'Returned to Verifier',
    7:  'Rejected',
    8:  'Pending Verification (Update)',
    9:  'Pending Approval (Update)',
    10: 'Approved',
    11: 'Returned to Creator (Update)',
    12: 'Returned to Verifier (Update)',
};

// CSS tone for each status code
export const STATUS_TONES = {
    1:  'draft',
    2:  'pending_verification',
    3:  'pending_approval',
    4:  'approved',
    5:  'returned_creator',
    6:  'returned_verifier',
    7:  'rejected',
    8:  'pending_verification_update',
    9:  'pending_approval_update',
    10: 'update_approved',
    11: 'returned_creator_update',
    12: 'returned_verifier_update',
};

export const STATUS_OPTIONS = [
    { value: 'ALL',  label: 'All Status' },
    { value: '1',    label: 'Draft' },
    { value: '2',    label: 'Pending Verification' },
    { value: '3',    label: 'Pending Approval' },
    { value: '4',    label: 'Approved' },
    { value: '5',    label: 'Returned to Creator' },
    { value: '6',    label: 'Returned to Verifier' },
    { value: '7',    label: 'Rejected' },
    { value: '8',    label: 'Pending Verification (Update)' },
    { value: '9',    label: 'Pending Approval (Update)' },
    { value: '10',   label: 'Approved' },
    { value: '11',   label: 'Returned to Creator (Update)' },
    { value: '12',   label: 'Returned to Verifier (Update)' },
];

// ─── Normalise a valueset API record into worklist row ───────────────────────
export const normalizeValueSetRow = (record) => {
    const statusCode = record.status ?? 1;
    const headNo = record.headNo ?? '';
    const nomenclature = record.nomenclature ?? '';
    return {
        id: record.txnDtlId,
        txnDtlId: record.txnDtlId,
        displayName: nomenclature ? `${headNo} - ${nomenclature}` : headNo,
        statusCode,
        statusTone: STATUS_TONES[statusCode] ?? 'draft',
        statusLabel: STATUS_LABELS[statusCode] ?? 'Draft',
        createdAt: record.createdAt ?? null,
        raw: record,
    };
};

// ─── Normalise a bookNo API record into worklist row ─────────────────────────
export const normalizeBookNoRow = (record) => {
    const statusCode = record.status ?? 1;
    const bookNo = record.bookNo ?? '';
    const nomenclature = record.nomenclature ?? '';
    return {
        id: record.bookNoTxnId,
        txnDtlId: record.bookNoTxnId,
        displayName: nomenclature ? `${bookNo} - ${nomenclature}` : bookNo,
        statusCode,
        statusTone: STATUS_TONES[statusCode] ?? 'draft',
        statusLabel: STATUS_LABELS[statusCode] ?? 'Draft',
        createdAt: record.createdAt ?? null,
        raw: record,
    };
};

// ─── Fetch worklist data from API ────────────────────────────────────────────
export const fetchWorklistData = async (head, userId) => {
    try {
        if (head.apiType === 'bookNo') {
            const response = await apiClient.get('/bookNo/fetch', {
                params: { userId },
            });
            const data = response?.data;
            const records = Array.isArray(data) ? data : (data?.data ?? data?.records ?? []);
            return records.map(normalizeBookNoRow);
        } else {
            const params = { userId };
            if (head.headName) {
                params.headName = head.headName;
            }
            const response = await apiClient.get('/valueset/fetch', { params });
            const data = response?.data;
            const records = Array.isArray(data) ? data : (data?.data ?? data?.records ?? []);
            return records.map(normalizeValueSetRow);
        }
    } catch (error) {
        console.error('Failed to fetch worklist data:', error);
        throw error;
    }
};

// ─── Stats helpers ────────────────────────────────────────────────────────────

// Convenience sets for approved / rejected statuses
const APPROVED_STATUSES = new Set([4, 10]);
const REJECTED_STATUSES = new Set([7]);
const TERMINAL_STATUSES = new Set([4, 7, 10]);

/**
 * Returns pending rows by role:
 *
 * creator:  NOT approved (4,10) AND NOT rejected (7)
 * verifier: submitted to verifier — status 2 (create) OR 8 (update)
 * approver: submitted to approver — status 3 (create) OR 9 (update)
 */
export const getPendingRows = (rows, role) => {
    if (role === 'approver') {
        return rows.filter((row) => row.statusCode === 3 || row.statusCode === 9);
    }
    if (role === 'verifier') {
        return rows.filter((row) => !TERMINAL_STATUSES.has(row.statusCode));
    }
    // creator: anything not terminal
    return rows.filter((row) => !TERMINAL_STATUSES.has(row.statusCode));
};

/**
 * Breakdown for the pending card subtext:
 *
 * creator:  draftLabel='Draft'      inProcessLabel='In Process'
 *           draft = status 1
 *           inProcess = everything else not approved/rejected
 *
 * verifier: draftLabel='Pending'    inProcessLabel='Verified'
 *           pending = status 2 or 8 (submitted to verifier, not yet actioned)
 *           verified = 3,5,6,9,11,12 (verifier has actioned)
 *
 * approver: no breakdown
 */
export const getPendingBreakdown = (rows, role) => {
    if (role === 'creator') {
        const draft = rows.filter((row) => row.statusCode === 1).length;
        const inProcess = rows.filter(
            (row) => row.statusCode !== 1 && !TERMINAL_STATUSES.has(row.statusCode)
        ).length;
        return {
            draft,
            inProcess,
            draftLabel: 'Draft',
            inProcessLabel: 'In Process',
        };
    }
    if (role === 'verifier') {
        const draft = rows.filter((row) => row.statusCode === 2 || row.statusCode === 8).length;
        const inProcess = rows.filter(
            (row) => [3, 5, 6, 9, 11, 12].includes(row.statusCode)
        ).length;
        return {
            draft,
            inProcess,
            draftLabel: 'Pending',
            inProcessLabel: 'Verified',
        };
    }
    return null;
};

export const resolveWorklistHead = (headId) => {
    return WORKLIST_HEADS.find((head) => head.id === headId) || WORKLIST_HEADS[0];
};