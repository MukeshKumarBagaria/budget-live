/**
 * headConfig.js
 * ─────────────────────────────────────────────────────────────────
 * Single source of truth for all 8 budget head types.
 *
 * Responsibilities:
 *   - Field definitions (id, label, type, validation rules)
 *   - Role permissions per field (editable / readonly / hidden)
 *   - Default UI values (intentional form defaults, NOT API data)
 *   - button configs per role
 *   - Remarks configs per role
 *   - Header text per role + head type
 *
 * What does NOT live here:
 *   - Dropdown option lists  → dropdownService.js  (API)
 *   - API↔form mapping       → genericHeadAdapter.js
 *   - Workflow action strings → headAdapters.js
 */

import { fontSize } from "@mui/system";

// ─── Validation Helpers ───────────────────────────────────────────────────────

/**
 * Validates demand number based on demand type.
 * 
 * Voted: 3 digits exactly (numeric only)
 * Charged: Special characters and dots only (no numbers), max 3 chars
 *          Allowed: . .. ... @ % & or combinations
 * 
 * @param {string} value - The demand number value
 * @param {string} demandType - 'voted' or 'charged'
 * @returns {string|null} - Error message or null if valid
 */
export const validateDemandNo = (value, demandType) => {
    if (!value) return null; // Required check happens separately

    if (demandType === 'voted') {
        // Voted: exactly 3 numeric digits
        if (!/^\d{3}$/.test(value)) {
            return '3 digit numeric only (e.g., 001, 050, 999)';
        }
    } else if (demandType === 'charged') {
        // Charged: only dots, double/triple dots, and special chars (@, %, &)
        // NO numeric characters allowed
        // Max 3 characters
        
        if (value.length > 3) {
            return 'Maximum 3 characters allowed';
        }
        
        if (/\d/.test(value)) {
            return 'No numeric characters allowed for Charged type';
        }
        
        // Check if only allowed special characters
        // Allowed: . @ % &
        // So "...", "..", ".", "@", "%", "&", ".@", etc. are all valid
        if (!/^[.@%&]+$/.test(value)) {
            return 'Only dots (.), @ , %, & allowed. Examples: ., .., ..., @, %, &';
        }
    }

    return null; // Valid
};

// ─── Common fields (shared across all 8 head types) ──────────────────────────

export const COMMON_FIELDS = {
    nomenclatureEn: {
        id: 'nomenclatureEn',
        label: 'Nomenclature (English)',
        type: 'text',
        placeholder: 'Enter description in English',
        required: true,
        validation: {
            pattern: /^[a-zA-Z0-9\s]+$/,
            message: 'No special characters allowed',
        },
    },

    nomenclatureHi: {
        id: 'nomenclatureHi',
        label: 'Nomenclature (Hindi)',
        type: 'text',
        placeholder: 'विवरण हिंदी में दर्ज करें',
        required: true,
        validation: {
            pattern: /^[\u0900-\u097F\s]+$/,
            message: 'Only Hindi (Devanagari) characters allowed',
        },
    },

    activeStatus: {
        id: 'activeStatus',
        label: 'Active Status',
        type: 'switch',
        required: true,
        helperText: 'Enable or disable this demand number',
        defaultValue: 'active',
        options: [{ value: 'active', label: 'Active' }],
        props: {
            fullWidth: true,
            sx: {
                gridColumn: '1 / -1',
                marginTop: '8px',
                marginBottom: '8px',
                backgroundColor: '#E5F4FF',
                border: '1.5px solid #309CE8',
                borderRadius: '8px',
                padding: '10px',
                height: '68px',
                display: 'grid',
                gridTemplateAreas: '"label switch" "subtext switch"',
                gridTemplateColumns: '1fr auto',
                gap: '4px',
                alignItems: 'center',
                '& .input-field-label': { gridArea: 'label', margin: 0, alignSelf: 'end' },
                '& .input-field-subtext': { gridArea: 'subtext', margin: 0, alignSelf: 'start' },
                '& .MuiFormControl-root': { gridArea: 'switch', width: 'auto', margin: 0 },
                '& .input-field-switch-label': { margin: 0, fontSize: '14px' },
            },
        },
    },
};

// ─── Specific fields (per head type) ─────────────────────────────────────────
// NOTE: dropdown fields intentionally omit inline `options` arrays.
//       Options come from dropdownService.js (API).
//       They are injected via getFieldOverrides() in each screen's config.

export const SPECIFIC_FIELDS = {

    // ── Demand Master ────────────────────────────────────────────────────────
        demandType: {
        id: 'demandType',
        label: 'Demand Type',
        type: 'radio',
        required: true,
        defaultValue: 'voted',
        options: [
            { value: 'voted', label: 'Voted' },
            { value: 'charged', label: 'Charged' },
        ],
    },
    demandNo: {
        id: 'demandNo',
        label: 'Demand Number',
        type: 'text',
        placeholder: 'Enter 3 digit demand number',
        required: true,
        validation: { pattern: /^[\d.@%&]+$/, message: 'Invalid format' },
    },



    bookNo: {
        id: 'bookNo',
        label: 'Book Number',
        type: 'dropdown',
        placeholder: '-- Please Select --',
        required: true,
        loadFromMaster: 'bookNo',
        // options injected at runtime via getFieldOverrides in DemandMasterScreen
    },

    // ── Major Head ───────────────────────────────────────────────────────────
    majorHeadCode: {
        id: 'majorHeadCode',
        label: 'Major Head Code',
        type: 'digit',
        digitLimit: 4,
        placeholder: 'Enter 4 digit major head code',
        required: true,
        helperText: 'Enter as per approved LMMH List only',
        validation: { pattern: /^\d{4}$/, message: '4 digit numeric only', unique: true },
    },

    sectorName: {
        id: 'sectorName',
        label: 'Sector Name',
        type: 'dropdown',
        placeholder: '-- Select Sector --',
        // required: true,
        loadFromMaster: 'sector',
        // options injected at runtime via getFieldOverrides in MajorHeadScreen
    },

    subSectorName: {
        id: 'subSectorName',
        label: 'Sub Sector Name',
        type: 'dropdown',
        placeholder: '-- Select Sub Sector --',
        // required: true,
        dependsOn: 'sectorName',
        loadFromMaster: 'subSector',
        // options injected at runtime via getFieldOverrides in MajorHeadScreen
    },

    // ── Sub Major Head ───────────────────────────────────────────────────────
    majorHeadDropdown: {
        id: 'majorHeadDropdown',
        label: 'Major Head Code & Name',
        type: 'dropdown',
        placeholder: '-- Select Major Head --',
        required: true,
        loadFromMaster: 'majorHead',
        helperText: 'Enter as per approved LMMH List only',
        // options injected at runtime via getFieldOverrides in SubMajorHeadScreen
    },

    subMajorHeadCode: {
        id: 'subMajorHeadCode',
        label: 'Sub Major Head Code',
        type: 'text',
        placeholder: 'Enter 2 character head code',
        required: true,
        validation: { pattern: /^[A-Za-z0-9]{2}$/, message: '2 character alphanumeric only', unique: true },
        props: { inputProps: { maxLength: 2 } },
    },

    // ── Minor Head ───────────────────────────────────────────────────────────
    subMajorHeadDropdown: {
        id: 'subMajorHeadDropdown',
        label: 'Sub Major Head Code & Name',
        type: 'dropdown',
        placeholder: '-- Select Sub Major Head --',
        required: false,
        dependsOn: 'majorHeadDropdown',
        loadFromMaster: 'subMajorHead',
        // options injected at runtime via getFieldOverrides in MinorHeadScreen
    },

    minorHeadCode: {
        id: 'minorHeadCode',
        label: 'Minor Head Code',
        type: 'digit',
        digitLimit: 3,
        placeholder: 'Enter 3 digit code',
        required: true,
        validation: { pattern: /^\d{3}$/, message: '3 digit numeric only', unique: true },
        props: { sx: { padding: '0px' } },
    },

    // ── Object Head ──────────────────────────────────────────────────────────
    objectHeadCode: {
        id: 'objectHeadCode',
        label: 'Object Head Code',
        type: 'digit',
        digitLimit: 2,
        placeholder: 'Enter 2 digit object head code',
        required: true,
        validation: { pattern: /^\d{2}$/, message: '2 digit numeric only', unique: true },
    },

    // ── Detail Head ──────────────────────────────────────────────────────────
    objectHeadDropdown: {
        id: 'objectHeadDropdown',
        label: 'Object Head',
        type: 'dropdown',
        placeholder: '-- Select Object Head --',
        required: true,
        loadFromMaster: 'objectHead',
        // options injected at runtime via getFieldOverrides in DetailHeadScreen
    },

    detailHeadCode: {
        id: 'detailHeadCode',
        label: 'Detail Head Code',
        type: 'digit',
        digitLimit: 3,
        placeholder: 'Enter 3 digit detail head code',
        required: true,
        validation: { pattern: /^\d{3}$/, message: '3 digit numeric only', unique: true },
    },

    // ── Book Number ──────────────────────────────────────────────────────────────
    bookNoCode: {
        id: 'bookNoCode',
        label: 'Book Number',
        type: 'digit',
        digitLimit: 2,
        placeholder: 'Enter 2 digit book no',
        required: true,
        validation: { pattern: /^\d{2}$/, message: '2 digit numeric only', unique: true },
    },

    // ── Segment Head ─────────────────────────────────────────────────────────
    segmentCode: {
        id: 'segmentCode',
        label: 'Segment Code',
        type: 'digit',
        digitLimit: 4,
        placeholder: 'Enter 4 digit segment code',
        required: true,
        // helperText: 'Last two must be between 00 and 11',
        validation: {
            pattern: /^\d{4}$/,
            message: '4 digit numeric only',
            // custom: (value) => {
            //     const lastTwo = value.slice(-2);
            //     const lastTwoNum = parseInt(lastTwo, 10);
            //     if (lastTwoNum < 0 || lastTwoNum > 11) {
            //         return 'Last 2 digits must be between 00 and 11';
            //     }
            //     return true;
            // },
            unique: true,
        },
    },

    sourceOfFund: {
        id: 'sourceOfFund',
        label: 'Source of Fund',
        type: 'dropdown',
        placeholder: '-- Select Source of Fund --',
        // required: true,
        options: [
            { value: 'CSS / CS', label: 'CSS / CS' },
            { value: 'State Scheme', label: 'State Scheme' },
            { value: 'Reserve Fund', label: 'Reserve Fund' },
            { value: 'NABARD', label: 'NABARD' },
            { value: 'CFIN Commission', label: 'CFIN Commission' },
        ],
    },

    targetCategory: {
        id: 'targetCategory',
        label: 'Target Category',
        type: 'dropdown',
        placeholder: '-- Select Target Category --',
        // required: true,
        options: [
            { value: 'Normal', label: 'Normal' },
            { value: 'SC/ST', label: 'SC/ST' },
            { value: 'TSP', label: 'TSP' },
        ],
    },
};

// ─── Budget Head Type Configurations ─────────────────────────────────────────

export const BUDGET_HEAD_CONFIG = {

    demandMaster: {
        name: 'Demand No',
        updateReadonlyFields: ['demandNo', 'bookNo'],
        fields: [
            // 'demandType', // Hidden as per latest requirement
            'demandNo',
            'bookNo',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            demandNo: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            bookNo: { creator: 'editable', verifier: 'editable', approver: 'readonly', editableRoles: ['approver'] },
            demandType: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            demandType: 'voted',
            activeStatus: 'active',
        },
    },

    majorHead: {
        name: 'Major Head',
        updateReadonlyFields: ['majorHeadCode'],
        fields: [
            'majorHeadCode',
            'nomenclatureEn',
            'nomenclatureHi',
            'sectorName',
            'subSectorName',
            'activeStatus',
        ],
        rolePermissions: {
            majorHeadCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            sectorName: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            subSectorName: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },

    subMajorHead: {
        name: 'Sub Major Head',
        updateReadonlyFields: ['majorHeadDropdown', 'subMajorHeadCode'],
        fields: [
            'majorHeadDropdown',
            'subMajorHeadCode',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            majorHeadDropdown: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            subMajorHeadCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },

    minorHead: {
        name: 'Minor Head',
        updateReadonlyFields: ['majorHeadDropdown', 'subMajorHeadDropdown', 'minorHeadCode'],
        fields: [
            'majorHeadDropdown',
            'subMajorHeadDropdown',
            'minorHeadCode',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            majorHeadDropdown: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            subMajorHeadDropdown: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            minorHeadCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier'] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },

    objectHead: {
        name: 'Object Head',
        updateReadonlyFields: ['objectHeadCode'],
        fields: [
            'objectHeadCode',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            objectHeadCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },

    detailHead: {
        name: 'Detail Head',
        updateReadonlyFields: ['objectHeadDropdown', 'detailHeadCode'],
        fields: [
            'objectHeadDropdown',
            'detailHeadCode',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            objectHeadDropdown: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: [] },
            detailHeadCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier'] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },

    bookNo: {
        name: 'Book No',
        updateReadonlyFields: ['bookNoCode'],
        fields: [
            'bookNoCode',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            bookNoCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier'] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },

    segmentHead: {
        name: 'Segment Code',
        updateReadonlyFields: ['segmentCode'],
        fields: [
            'segmentCode',
            'sourceOfFund',
            'targetCategory',
            'nomenclatureEn',
            'nomenclatureHi',
            'activeStatus',
        ],
        rolePermissions: {
            segmentCode: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier'] },
            sourceOfFund: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
            targetCategory: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
            nomenclatureEn: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            nomenclatureHi: { creator: 'editable', verifier: 'readonly', approver: 'readonly', editableRoles: ['verifier', 'approver'] },
            activeStatus: { creator: 'editable', verifier: 'editable', approver: 'editable', editableRoles: [] },
        },
        defaultValues: {
            activeStatus: 'active',
        },
    },
};

// ─── Remarks configuration per role ──────────────────────────────────────────

export const BUDGET_HEAD_REMARKS = {
    creator: {
        label: 'Creator Remarks',
        placeholder: 'Enter remarks...',
        required: false,
        maxLength: 500,
    },
    verifier: {
        label: 'Verifier Remarks',
        placeholder: 'Enter remarks... Mandatory if Returning.',
        required: false,
        maxLength: 500,
    },
    approver: {
        label: 'Approver Remarks',
        placeholder: 'Enter remarks... Mandatory if Returning.',
        required: false,
        maxLength: 500,
    },
};

/**
 * Get the editable remarks field config and all remarks to display for the given role.
 * 
 * Returns an object with:
 *   - editableRemarksKey: 'creatorRemarks' | 'verifierRemarks' | 'approverRemarks'
 *   - editableConfig: config object for the editable field
 *   - remarks: array of { label, key, isEditable } describing all remarks to show
 * 
 * @example
 * const { editableRemarksKey, remarks } = getRoleRemarksStructure('creator');
 * // remarks = [
 * //   { label: 'Creator Remarks', key: 'creatorRemarks', isEditable: true },
 * //   { label: 'Verifier Remarks', key: 'verifierRemarks', isEditable: false },
 * //   { label: 'Approver Remarks', key: 'approverRemarks', isEditable: false },
 * // ]
 */
export const getRoleRemarksStructure = (role) => {
    const roleRemarkMap = {
        creator: 'creatorRemarks',
        verifier: 'verifierRemarks',
        approver: 'approverRemarks',
    };

    const editableRemarksKey = roleRemarkMap[role] || 'creatorRemarks';
    const editableConfig = BUDGET_HEAD_REMARKS[role];

    const remarks = [
        {
            label: 'Creator Remarks',
            key: 'creatorRemarks',
            isEditable: role === 'creator',
        },
        {
            label: 'Verifier Remarks',
            key: 'verifierRemarks',
            isEditable: role === 'verifier',
        },
        {
            label: 'Approver Remarks',
            key: 'approverRemarks',
            isEditable: role === 'approver',
        },
    ];

    return {
        editableRemarksKey,
        editableConfig,
        remarks,
    };
};

// ─── button configuration per role ────────────────────────────────────

export const BUDGET_HEAD_ACTIONS = {
    creator: [
        { variant: 'reset', label: 'Reset' },
        { variant: 'draft', label: 'Save' },
        { variant: 'submit', label: 'Submit' },
    ],
    verifier: [
        { variant: 'return', label: 'Return' },
        { variant: 'submit', label: 'Verify' },
    ],
    approver: [
        { variant: 'return', label: 'Return' },
        { variant: 'submit', label: 'Approve' },
    ],
};

// ─── Header text per role + head type ────────────────────────────────────────

export const BUDGET_HEAD_HEADERS = {
    creator: (name) => ({ title: `Create ${name}`, subtitle: `Fill in the details below to create a new ${name.toLowerCase()} record.` }),
    verifier: (name) => ({ title: `Verify ${name}`, subtitle: `Review and verify the ${name.toLowerCase()} record details.` }),
    approver: (name) => ({ title: `Approve ${name}`, subtitle: `Review and approve the ${name.toLowerCase()} record.` }),
    // Sprint 2 — Update flow headers
    update_creator: (name) => ({ title: `Update ${name}`, subtitle: `Edit the Below Input Fields to Update the existing ${name}.` }),
    update_verifier: (name) => ({ title: `Verify  Updated ${name}`, subtitle: `Review and verify the Updated ${name} details.` }),
    update_approver: (name) => ({ title: `Approve Updated ${name}`, subtitle: `Review and approve the Updated ${name}.` }),
};

// ─── Helper functions ─────────────────────────────────────────────────────────

/**
 * Builds a flat array of field descriptors for a given head type and role.
 * Each descriptor merges the base field definition with its role permissions
 * and any configured default value.
 */
export const getBudgetHeadFields = (budgetHeadType) => {
    const config = BUDGET_HEAD_CONFIG[budgetHeadType];
    if (!config) throw new Error(`Budget head type "${budgetHeadType}" not found`);

    return config.fields.map((fieldId) => {
        const fieldDef = COMMON_FIELDS[fieldId] || SPECIFIC_FIELDS[fieldId];
        if (!fieldDef) throw new Error(`Field "${fieldId}" not found`);

        const perms = config.rolePermissions[fieldId];
        if (!perms) throw new Error(`Role permissions for "${fieldId}" not found in ${budgetHeadType}`);

        return {
            ...fieldDef,
            roles: {
                creator: perms.creator,
                verifier: perms.verifier,
                approver: perms.approver,
            },
            editableRoles: perms.editableRoles || [],
            defaultValue: config.defaultValues?.[fieldId],
        };
    });
};

/** Returns the page header object for a given role and head type. */
export const getBudgetHeadHeader = (role, budgetHeadType) => {
    const config = BUDGET_HEAD_CONFIG[budgetHeadType];
    if (!config) throw new Error(`Budget head type "${budgetHeadType}" not found`);

    const headerFn = BUDGET_HEAD_HEADERS[role];
    if (!headerFn) throw new Error(`Role "${role}" not found in BUDGET_HEAD_HEADERS`);

    return headerFn(config.name);
};

/** Returns a list of { id, name } for all configured head types. */
export const getBudgetHeadTypes = () =>
    Object.keys(BUDGET_HEAD_CONFIG).map((key) => ({
        id: key,
        name: BUDGET_HEAD_CONFIG[key].name,
    }));