/**
 * genericHeadAdapter.js
 * ─────────────────────────────────────────────────────────────────
 * Handles the translation between API response shapes and form data
 * shapes for all 8 budget head types.
 *
 * Two responsibilities:
 *   1. mapRecordToForm   — API record → flat formData object
 *   2. buildPayload      — formData + role + action → API request body
 *
 * Both are driven by TYPE_MAPPINGS, which describes the differences
 * between head types (primary code field name, dependent field names).
 * Everything common (nomenclature, activeFlag, remarks) is handled
 * in the base logic below the mapping.
 */

import {
    normalizeText,
    mapActiveFlagToStatus,
    mapStatusToActiveFlag,
    WORKFLOW_ACTIONS,
} from './headAdapters.js';

import { BUDGET_HEAD_CONFIG } from './headConfig.js';

// ─── Per-head-type field mapping descriptors ──────────────────────────────────
//
// primaryCode:  the form field id that holds the head's own code
// apiFields:    { apiResponseKey: formFieldId } for dependent/linked fields
//               (sector, major head refs, etc.)
//
// NOTE — bookNo special case:
//   The API uses "bookNoTxnId" (not "txnDtlId") as the transaction id field,
//   and "bookNo" (not "headNo") as the primary code field.
//   This is handled explicitly in mapRecordToForm and buildPayload below.

const TYPE_MAPPINGS = {
    demandMaster: {
        primaryCode: 'demandNo',
        apiFields:   { bookNo: 'bookNo', demandType: 'demandType' },
    },
    majorHead: {
        primaryCode: 'majorHeadCode',
        apiFields:   { sectorCode: 'sectorName', subsectorCode: 'subSectorName' },
    },
    subMajorHead: {
        primaryCode: 'subMajorHeadCode',
        apiFields:   { majorHead: 'majorHeadDropdown' },
    },
    minorHead: {
        primaryCode: 'minorHeadCode',
        apiFields:   { majorHead: 'majorHeadDropdown', subMajorHead: 'subMajorHeadDropdown' },
    },
    objectHead: {
        primaryCode: 'objectHeadCode',
        apiFields:   {},
    },
    detailHead: {
        primaryCode: 'detailHeadCode',
        apiFields:   { objectHead: 'objectHeadDropdown' },
    },
    bookNo: {
        primaryCode: 'bookNoCode',
        apiFields:   {},
    },
    segmentHead: {
        primaryCode: 'segmentCode',
        apiFields:   { sourceOfFund: 'sourceOfFund', targetCategory: 'targetCategory' },
    },
};

// ─── API record → form data ───────────────────────────────────────────────────

export const mapRecordToForm = (record, budgetHeadType) => {
    const config = TYPE_MAPPINGS[budgetHeadType];
    if (!config) throw new Error(`Unknown budgetHeadType: ${budgetHeadType}`);

    // bookNo uses a different transaction id field name than all other head types
    const txnDtlId = budgetHeadType === 'bookNo'
        ? (record?.bookNoTxnId ?? record?.txnDtlId ?? record?.id ?? '')
        : (record?.txnDtlId    ?? record?.id ?? '');

    const base = {
        txnDtlId,
        [config.primaryCode]: normalizeText(
            record?.headNo ?? record?.[budgetHeadType] ?? record?.[config.primaryCode]
        ),
        nomenclatureEn:  normalizeText(record?.nomenclature),
        nomenclatureHi:  normalizeText(record?.nomenclatureHin),
        activeStatus:    mapActiveFlagToStatus(record?.activeFlag),
        creatorRemarks:  normalizeText(record?.creatorRemarks),
        verifierRemarks: normalizeText(record?.verifierRemarks),
        approverRemarks: normalizeText(record?.approverRemarks),
    };

    // Merge dependent/linked fields
    Object.entries(config.apiFields).forEach(([apiKey, formKey]) => {
        base[formKey] = normalizeText(record?.[apiKey] ?? record?.[formKey]);
    });

    return base;
};

// ─── Form data → API request body ────────────────────────────────────────────

export const buildPayload = ({ formData, role, remarks, variant, budgetHeadType, attachmentIds, urls }) => {
    const config   = TYPE_MAPPINGS[budgetHeadType];
    const headName = BUDGET_HEAD_CONFIG[budgetHeadType]?.name || budgetHeadType;

    const action = WORKFLOW_ACTIONS[role]?.[variant] || variant.toUpperCase();

    const base = {
        // Include transaction id only when editing an existing record.
        // bookNo uses a different field name for its transaction id.
        ...(budgetHeadType === 'bookNo' && formData.txnDtlId
            ? { bookNoTxnId: Number(formData.txnDtlId) }
            : {}),
        ...(budgetHeadType !== 'bookNo' && formData.txnDtlId
            ? { txnDtlId: Number(formData.txnDtlId) }
            : {}),

        headNo:           normalizeText(formData[config.primaryCode]),
        headName,
        nomenclature:     normalizeText(formData.nomenclatureEn),
        nomenclatureHin:  normalizeText(formData.nomenclatureHi),
        creatorRemarks:   role === 'creator'  ? normalizeText(remarks) : normalizeText(formData.creatorRemarks),
        verifierRemarks:  role === 'verifier' ? normalizeText(remarks) : normalizeText(formData.verifierRemarks),
        approverRemarks:  role === 'approver' ? normalizeText(remarks) : normalizeText(formData.approverRemarks),
        activeFlag:       mapStatusToActiveFlag(formData.activeStatus),
        attachmentIds: attachmentIds || null, // IDs for existing/newly uploaded files
        urls:          urls || null,          // List of { url, displayName }
        action,
    };

    // bookNo sends its primary code under "bookNo" key, not "headNo"
    if (budgetHeadType === 'bookNo') {
        base.bookNo = normalizeText(formData.bookNoCode);
    } else {
        Object.entries(config.apiFields).forEach(([apiKey, formKey]) => {
            base[apiKey] = normalizeText(formData[formKey]);
        });
    }

    return base;
};

// ─── Public factory used by headScreenConfig ──────────────────────────────────

export const createGenericHeadAdapter = (budgetHeadType) => ({
    mapRecordToFormData: (record) => mapRecordToForm(record, budgetHeadType),
    buildPayload:        (context) => buildPayload({ ...context, budgetHeadType }),
});