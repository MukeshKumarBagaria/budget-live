/**
 * searchConfig.js
 * ─────────────────────────────────────────────────────────────────
 * Configuration for the Search & Update screens (Sprint 2).
 *
 * Defines per head type:
 *   - SEARCH_FIELDS        → filter fields in the search area
 *   - SEARCH_TABLE_COLUMNS → columns for the results DataTable
 *   - SEARCH_HEADERS       → page title / subtitle
 *   - SEARCH_HEAD_MAPPING  → route slug → API headName
 *
 * Field types & validation:
 *   - text       → alphanumeric + spaces only
 *   - digit      → numeric only with digitLimit
 *   - textHi     → Hindi (Devanagari) characters only
 */

import { STATUS_LABELS, STATUS_TONES } from '../../../mocks/worklistData.js';

// ─── Validation patterns (matching creation flow) ──────────────────────────────
const VALIDATION_PATTERNS = {
    textEn: {
        pattern: /^[a-zA-Z0-9\s]*$/,
        message: 'Only letters, numbers and spaces allowed',
    },
    textHi: {
        pattern: /^[\u0900-\u097F\s]*$/,
        message: 'Only Hindi (Devanagari) characters and spaces allowed',
    },
};

// ─── Route slug → API headName mapping ────────────────────────────────────────

export const SEARCH_HEAD_MAPPING = {
    'demand-head':     { headName: 'Demand No',       apiType: 'valueset', configKey: 'demandMaster' },
    'major-head':      { headName: 'Major Head',      apiType: 'valueset', configKey: 'majorHead' },
    'sub-major-head':  { headName: 'Sub Major Head',  apiType: 'valueset', configKey: 'subMajorHead' },
    'minor-head':      { headName: 'Minor Head',      apiType: 'valueset', configKey: 'minorHead' },
    'segment-code':    { headName: 'Segment Code',    apiType: 'valueset', configKey: 'segmentHead' },
    'object-code':     { headName: 'Object Head',     apiType: 'valueset', configKey: 'objectHead' },
    'detail-head':     { headName: 'Detail Head',     apiType: 'valueset', configKey: 'detailHead' },
    'book-no':         { headName: null,               apiType: 'bookNo',  configKey: 'bookNo' },
};

// ─── Search page headers ──────────────────────────────────────────────────────

export const SEARCH_HEADERS = {
    'demand-head':     { title: 'Search Demand Number Master',    subtitle: 'Use the filters below to search for existing demand numbers' },
    'major-head':      { title: 'Search Major Head Master',       subtitle: 'Use the filters below to search for existing major heads' },
    'sub-major-head':  { title: 'Search Sub Major Head Master',   subtitle: 'Use the filters below to search for existing sub major heads' },
    'minor-head':      { title: 'Search Minor Head Master',       subtitle: 'Use the filters below to search for existing minor heads' },
    'segment-code':    { title: 'Search Segment Code Master',     subtitle: 'Use the filters below to search for existing segment codes' },
    'object-code':     { title: 'Search Object Code Master',      subtitle: 'Use the filters below to search for existing object codes' },
    'detail-head':     { title: 'Search Detail Head Master',      subtitle: 'Use the filters below to search for existing detail heads' },
    'book-no':         { title: 'Search Book Number Master',      subtitle: 'Use the filters below to search for existing book numbers' },
};

// ─── Search filter fields per head type ───────────────────────────────────────
//
// Each field: { id, label, type, placeholder?, options?, dependsOn?, loadFromMaster?,
//              digitLimit?, apiKey? }
//
// `apiKey` = the key sent to the search API DTO. Defaults to `id` if omitted.

export const SEARCH_FIELDS = {
    'demand-head': [
        { id: 'headNo',            label: 'Demand No',              type: 'text',     placeholder: 'Enter demand number', apiKey: 'headNo', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description Of Demand', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description Of Demand', validation: VALIDATION_PATTERNS.textHi },
        { id: 'bookNo',            label: 'Book No',                type: 'dropdown', placeholder: 'Select Book Number',   loadFromMaster: 'bookNo' },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'major-head': [
        { id: 'headNo',            label: 'Major Head',             type: 'digit',    digitLimit: 4, placeholder: 'Enter major head code', apiKey: 'headNo' },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description Of Major Head', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description Of Major Head', validation: VALIDATION_PATTERNS.textHi },
        { id: 'sectorCode',        label: 'Sector Name',            type: 'dropdown', placeholder: '-- Select Sector --',      loadFromMaster: 'sector' },
        { id: 'subsectorCode',     label: 'Sub Sector Name',        type: 'dropdown', placeholder: '-- Select Sub-Sector --',  loadFromMaster: 'subSector', dependsOn: 'sectorCode' },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'sub-major-head': [
        { id: 'majorHead',         label: 'Major Head',             type: 'dropdown', placeholder: '-- Select Major Head --',  loadFromMaster: 'majorHead' },
        { id: 'headNo',            label: 'Sub Major Head Code',    type: 'text',     placeholder: 'Enter 2 character code',   apiKey: 'headNo', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textHi },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'minor-head': [
        { id: 'majorHead',         label: 'Major Head',             type: 'dropdown', placeholder: '-- Select Major Head --',      loadFromMaster: 'majorHead', required: true },
        { id: 'subMajorHead',      label: 'Sub Major Head',         type: 'dropdown', placeholder: '-- Select Sub Major Head --',  loadFromMaster: 'subMajorHead', dependsOn: 'majorHead' },
        { id: 'headNo',            label: 'Minor Head Code',        type: 'digit',    digitLimit: 3, placeholder: 'Enter 3 digit code', apiKey: 'headNo' },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textHi },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'object-code': [
        { id: 'headNo',            label: 'Object Head Code',       type: 'digit',    digitLimit: 2, placeholder: 'Enter 2 digit code', apiKey: 'headNo' },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textHi },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'detail-head': [
        { id: 'objectHead',        label: 'Object Head',            type: 'dropdown', placeholder: '-- Select Object Head --', loadFromMaster: 'objectHead' },
        { id: 'headNo',            label: 'Detail Head Code',       type: 'digit',    digitLimit: 3, placeholder: 'Enter 3 digit code', apiKey: 'headNo' },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textHi },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'book-no': [
        { id: 'headNo',            label: 'Book Number',            type: 'digit',    digitLimit: 2, placeholder: 'Enter 2 digit book no', apiKey: 'bookNo' },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textHi },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],

    'segment-code': [
        { id: 'headNo',            label: 'Segment Code',           type: 'digit',    digitLimit: 4, placeholder: 'Enter 4 digit code', apiKey: 'headNo' },
        { id: 'sourceOfFund',      label: 'Source of Fund',         type: 'dropdown', options: [
            { value: 'CSS / CS', label: 'CSS / CS' },
            { value: 'State Scheme', label: 'State Scheme' },
            { value: 'Reserve Fund', label: 'Reserve Fund' },
            { value: 'NABARD', label: 'NABARD' },
            { value: 'CFIN Commission', label: 'CFIN Commission' },
        ], apiKey: 'sourceOfFund' },
        { id: 'targetCategory',    label: 'Target Category',        type: 'dropdown', options: [
            { value: 'Normal', label: 'Normal' },
            { value: 'SC/ST', label: 'SC/ST' },
            { value: 'TSP', label: 'TSP' },
        ], apiKey: 'targetCategory' },
        { id: 'nomenclature',      label: 'Nomenclature (English)', type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textEn },
        { id: 'nomenclatureHin',   label: 'Nomenclature (Hindi)',   type: 'text',     placeholder: 'Description', validation: VALIDATION_PATTERNS.textHi },
        { id: 'activeFlag',        label: 'Active Flag',            type: 'radio',  defaultValue: 'all',
            options: [
                { value: 'all', label: 'All' },
                { value: '1', label: 'Active' },
                { value: '0', label: 'Non-Active' },
            ],
        },
    ],
};

// ─── Results table columns per head type ──────────────────────────────────────
//
// Each column: { key, label, render? }
// `render` is optional — column renders raw value by default.
// Active Flag and Status columns use shared renderers injected at runtime.

export const SEARCH_TABLE_COLUMNS = {
    'demand-head': [
        { key: 'headNo',           label: 'Demand No' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
        { key: 'bookNo',           label: 'Book No' },
        // { key: 'demandType',       label: 'Demand Type' },
    ],

    'major-head': [
        { key: 'headNo',           label: 'Major Head' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
        { key: 'sectorCode',       label: 'Sector Name' },
        { key: 'subsectorCode',    label: 'Sub-Sector Name' },
    ],

    'sub-major-head': [
        { key: 'majorHead',        label: 'Major Head' },
        { key: 'headNo',           label: 'Sub Major Head' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
    ],

    'minor-head': [
        { key: 'majorHead',        label: 'Major Head' },
        { key: 'subMajorHead',     label: 'Sub Major Head' },
        { key: 'headNo',           label: 'Minor Head' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
    ],

    'object-code': [
        { key: 'headNo',           label: 'Object Head' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
    ],

    'detail-head': [
        { key: 'objectHead',       label: 'Object Head' },
        { key: 'headNo',           label: 'Detail Head' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
    ],

    'book-no': [
        { key: 'bookNo',           label: 'Book No' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
    ],

    'segment-code': [
        { key: 'headNo',           label: 'Segment Code' },
        { key: 'sourceOfFund',     label: 'Source of Fund' },
        { key: 'targetCategory',   label: 'Target Category' },
        { key: 'nomenclature',     label: 'Nomenclature (English)' },
        { key: 'nomenclatureHin',  label: 'Nomenclature (Hindi)' },
    ],
};

// ─── Shared renderers ─────────────────────────────────────────────────────────

/** Renders the Active Flag cell as a colored badge */
export const renderActiveFlag = (value) => {
    const isActive = value === 1 || value === '1' || value === true;
    const className = isActive
        ? 'search-badge search-badge--active'
        : 'search-badge search-badge--inactive';
    return <span className={className}>{isActive ? 'Active' : 'IN-Active'}</span>;
};

/** Renders the Status cell as a colored badge */
export const renderStatus = (statusCode) => {
    const label = STATUS_LABELS[statusCode] ?? 'Unknown';
    const tone  = STATUS_TONES[statusCode]  ?? 'draft';
    return <span className={`search-badge search-badge--status-${tone}`}>{label}</span>;
};

// ─── Resolve helpers ──────────────────────────────────────────────────────────

/** Returns the SEARCH_HEAD_MAPPING entry for a given route slug */
export const resolveSearchHead = (headType) =>
    SEARCH_HEAD_MAPPING[headType] || SEARCH_HEAD_MAPPING['demand-head'];

/** Returns the search page header for a given route slug */
export const resolveSearchHeader = (headType) =>
    SEARCH_HEADERS[headType] || SEARCH_HEADERS['demand-head'];

/** Returns the search filter fields for a given route slug */
export const resolveSearchFields = (headType) =>
    SEARCH_FIELDS[headType] || SEARCH_FIELDS['demand-head'];

/** Returns the table columns (without active/status/action) for a given route slug */
export const resolveSearchColumns = (headType) =>
    SEARCH_TABLE_COLUMNS[headType] || SEARCH_TABLE_COLUMNS['demand-head'];

/**
 * Builds the default (empty) filter state from the search fields.
 * Each field starts with '' or its defaultValue.
 */
export const buildDefaultFilters = (headType) => {
    const fields = resolveSearchFields(headType);
    return fields.reduce((acc, field) => {
        acc[field.id] = field.defaultValue ?? '';
        return acc;
    }, {});
};
