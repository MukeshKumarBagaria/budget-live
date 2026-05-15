/**
 * SearchLayout.jsx
 * ─────────────────────────────────────────────────────────────────
 * Main search page for Budget Head Search & Update (Sprint 2).
 *
 * Layout:
 *   - PageTitle header (blue gradient)
 *   - SearchFilters (filter form with dynamic fields)
 *   - SearchResults (DataTable with pagination)
 *
 * Reads headType from URL params, loads config-driven fields,
 * handles API calls for Type-1 (filter) and Type-2 (global) search.
 */

import React, { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import PageTitle from '../../../components/ui/PageTitle/PageTitle.jsx';
import { useDropdownOptions } from '../hooks/useDropdownOptions.js';
import { showErrorToast } from '../../../components/ui/Toast';
import searchService from '../services/searchService.js';
import {
    resolveSearchHead,
    resolveSearchHeader,
    resolveSearchFields,
    resolveSearchColumns,
    buildDefaultFilters,
} from '../utils/searchConfig.jsx';
import { WORKLIST_HEADS } from '../../../mocks/worklistData.js';
import SearchFilters from './SearchFilters.jsx';
import SearchResults from './SearchResults.jsx';
import './searchlayout.css';

const SearchLayout = () => {
    const navigate = useNavigate();
    const { headType = 'demand-head' } = useParams();

    // ── Config resolution ────────────────────────────────────────────────────
    const headMapping   = resolveSearchHead(headType);
    const pageHeader    = resolveSearchHeader(headType);
    const searchFields  = resolveSearchFields(headType);
    const tableColumns  = resolveSearchColumns(headType);

    // ── Filter state ─────────────────────────────────────────────────────────
    const [filters, setFilters] = useState(() => buildDefaultFilters(headType));
    const [globalSearch, setGlobalSearch] = useState('');
    const globalSearchTimer = useRef(null);

    // ── Results state ────────────────────────────────────────────────────────
    const [records, setRecords] = useState([]);
    const [totalPages, setTotalPages] = useState(1);
    const [totalElements, setTotalElements] = useState(0);
    const [currentPage, setCurrentPage] = useState(0);
    const [pageSize, setPageSize] = useState(10);
    const [loading, setLoading] = useState(false);
    const [hasSearched, setHasSearched] = useState(false);

    // ── Dropdown options for filter fields ────────────────────────────────────
    // Collect all loadFromMaster types and dependent values
    const dropdownFields = useMemo(
        () => searchFields.filter((f) => f.loadFromMaster),
        [searchFields]
    );

    // We'll load dropdown options for each master type
    // For simplicity, use individual hook calls for common types
    const sectorOpts     = useDropdownOptions('sector');
    const subSectorOpts  = useDropdownOptions('subSector', filters.sectorCode || null);
    const majorHeadOpts  = useDropdownOptions('majorHead');
    const subMajorOpts   = useDropdownOptions('subMajorHead', filters.majorHead || null);
    const objectHeadOpts = useDropdownOptions('objectHead');
    const bookNoOpts     = useDropdownOptions('bookNo');

    // Map of field id → options array
    const dropdownOptions = useMemo(() => {
        const map = {};
        dropdownFields.forEach((field) => {
            switch (field.loadFromMaster) {
                case 'sector':       map[field.id] = sectorOpts.options;     break;
                case 'subSector':    map[field.id] = subSectorOpts.options;  break;
                case 'majorHead':    map[field.id] = majorHeadOpts.options;  break;
                case 'subMajorHead': map[field.id] = subMajorOpts.options;   break;
                case 'objectHead':   map[field.id] = objectHeadOpts.options; break;
                case 'bookNo':       map[field.id] = bookNoOpts.options;     break;
                default:             map[field.id] = [];
            }
        });
        return map;
    }, [dropdownFields, sectorOpts.options, subSectorOpts.options,
        majorHeadOpts.options, subMajorOpts.options, objectHeadOpts.options, bookNoOpts.options]);

    // ── Reset filters when head type changes ─────────────────────────────────
    useEffect(() => {
        setFilters(buildDefaultFilters(headType));
        setGlobalSearch('');
        setRecords([]);
        setTotalPages(1);
        setTotalElements(0);
        setCurrentPage(0);
        setHasSearched(false);
    }, [headType]);

    // ── Filter change handler ────────────────────────────────────────────────
    const handleFilterChange = useCallback((fieldId, value) => {
        setFilters((prev) => {
            const next = { ...prev, [fieldId]: value };

            // Clear dependent dropdown when parent changes
            const dependentField = searchFields.find((f) => f.dependsOn === fieldId);
            if (dependentField) {
                next[dependentField.id] = '';
            }

            return next;
        });
    }, [searchFields]);

    // ── Reset handler ────────────────────────────────────────────────────────
    const handleReset = useCallback(() => {
        setFilters(buildDefaultFilters(headType));
        setGlobalSearch('');
        setRecords([]);
        setTotalPages(1);
        setTotalElements(0);
        setCurrentPage(0);
        setHasSearched(false);
    }, [headType]);

    // ── Required-field validation ─────────────────────────────────────────────
    const [filterErrors, setFilterErrors] = useState({});

    const validateRequiredFields = useCallback(() => {
        const errors = {};
        searchFields.forEach((field) => {
            if (field.required && !filters[field.id]) {
                errors[field.id] = `${field.label} is required`;
            }
        });
        setFilterErrors(errors);
        return Object.keys(errors).length === 0;
    }, [searchFields, filters]);

    // ── Type validation helper ───────────────────────────────────────────────
    const validateFieldTypes = useCallback(() => {
        const typeErrors = {};
        searchFields.forEach((field) => {
            const value = filters[field.id];
            if (!value) return; // Skip empty values

            // Pattern validation (for text fields with validation rules)
            if (field.validation && field.validation.pattern) {
                if (!field.validation.pattern.test(value)) {
                    typeErrors[field.id] = field.validation.message || 'Invalid format';
                }
            }
        });
        return typeErrors;
    }, [searchFields, filters]);

    // ── Type-1: Filter Search ────────────────────────────────────────────────
    const handleSearch = useCallback(async (page = 0) => {
        // Check required fields
        if (!validateRequiredFields()) {
            showErrorToast('Validation Error', 'Please fill in all required fields before searching.');
            return;
        }

        // Check type validation
        const typeErrors = validateFieldTypes();
        if (Object.keys(typeErrors).length > 0) {
            setFilterErrors(typeErrors);
            showErrorToast('Validation Error', 'Please fix the validation errors before searching.');
            return;
        }

        setLoading(true);
        setHasSearched(true);
        try {
            const result = await searchService.searchByFilters(headType, filters, {
                page,
                size: pageSize,
            });
            setRecords(result.records);
            setTotalPages(result.totalPages);
            setTotalElements(result.totalElements);
            setCurrentPage(result.currentPage);
        } catch (err) {
            console.error('[SearchLayout] Filter search failed:', err);
            setRecords([]);
            setTotalPages(1);
            setTotalElements(0);
        } finally {
            setLoading(false);
        }
    }, [headType, filters, pageSize, validateRequiredFields, validateFieldTypes]);

    // ── Type-2: Global Search (debounced) ────────────────────────────────────
    const handleGlobalSearch = useCallback(async (searchTerm, page = 0) => {
        if (!searchTerm.trim()) {
            // If cleared, re-run filter search
            handleSearch(page);
            return;
        }
        setLoading(true);
        try {
            const result = await searchService.searchGlobal(headType, searchTerm, {
                page,
                size: pageSize,
            });
            setRecords(result.records);
            setTotalPages(result.totalPages);
            setTotalElements(result.totalElements);
            setCurrentPage(result.currentPage);
        } catch (err) {
            console.error('[SearchLayout] Global search failed:', err);
            setRecords([]);
            setTotalPages(1);
            setTotalElements(0);
        } finally {
            setLoading(false);
        }
    }, [headType, pageSize, handleSearch]);

    // Debounced global search handler
    const handleGlobalSearchChange = useCallback((value) => {
        setGlobalSearch(value);
        if (!hasSearched) return; // Don't trigger search if no filter search done yet

        clearTimeout(globalSearchTimer.current);
        globalSearchTimer.current = setTimeout(() => {
            handleGlobalSearch(value, 0);
        }, 500);
    }, [hasSearched, handleGlobalSearch]);

    // ── Pagination handler ───────────────────────────────────────────────────
    const handlePageChange = useCallback((page) => {
        if (globalSearch.trim()) {
            handleGlobalSearch(globalSearch, page);
        } else {
            handleSearch(page);
        }
    }, [globalSearch, handleGlobalSearch, handleSearch]);

    // ── Page size handler ────────────────────────────────────────────────────
    const handlePageSizeChange = useCallback((newSize) => {
        setPageSize(newSize);
        setCurrentPage(0);
        // Execute search immediately with the new page size (don't wait for state update)
        if (hasSearched) {
            if (globalSearch.trim()) {
                searchService
                    .searchGlobal(headType, globalSearch, {
                        page: 0,
                        size: newSize,
                    })
                    .then((result) => {
                        setRecords(result.records);
                        setTotalPages(result.totalPages);
                        setTotalElements(result.totalElements);
                        setCurrentPage(result.currentPage);
                    })
                    .catch((err) => {
                        console.error('[SearchLayout] Global search failed:', err);
                        setRecords([]);
                        setTotalPages(1);
                        setTotalElements(0);
                    });
            } else {
                searchService
                    .searchByFilters(headType, filters, {
                        page: 0,
                        size: newSize,
                    })
                    .then((result) => {
                        setRecords(result.records);
                        setTotalPages(result.totalPages);
                        setTotalElements(result.totalElements);
                        setCurrentPage(result.currentPage);
                    })
                    .catch((err) => {
                        console.error('[SearchLayout] Filter search failed:', err);
                        setRecords([]);
                        setTotalPages(1);
                        setTotalElements(0);
                    });
            }
        }
    }, [hasSearched, globalSearch, headType, filters]);

    // ── Edit handler — navigate to update screen ─────────────────────────────
    const handleEdit = useCallback((row) => {
        const worklistHead = WORKLIST_HEADS.find((h) => h.id === headType);
        if (!worklistHead) return;

        const txnId = row.txnDtlId || row.bookNoTxnId || row.id;
        const createPath = worklistHead.createPath;

        // Tells BudgetHeadScreen this is Search → Update (approved row); creator may edit
        // to file an update. Worklist opens the same path without fromSearch, so normal
        // queue locking still applies.
        navigate(`${createPath}?id=${txnId}&action=update&fromSearch=1`, {
            state: {
                title: `Update ${worklistHead.label}`,
                breadcrumbs: [
                    { label: 'Search', path: `/search-update/${headType}` },
                    { label: worklistHead.label, path: `/search-update/${headType}` },
                    { label: 'Update', path: '' },
                ],
            },
        });
    }, [headType, navigate]);

    // ── Create New handler — navigate to create page ──────────────────────────
    const handleCreateNew = useCallback(() => {
        const worklistHead = WORKLIST_HEADS.find((h) => h.id === headType);
        if (!worklistHead) return;

        const createPath = worklistHead.createPath;

        navigate(createPath, {
            state: {
                title: `Create New ${worklistHead.label}`,
                breadcrumbs: [
                    { label: 'Search', path: `/search-update/${headType}` },
                    { label: worklistHead.label, path: `/search-update/${headType}` },
                    { label: 'Create', path: '' },
                ],
            },
        });
    }, [headType, navigate]);

    // ── Render ───────────────────────────────────────────────────────────────
    return (
        <div className="search-page">
            <PageTitle
                title={pageHeader.title}
                subtitle={pageHeader.subtitle}
            />

            <SearchFilters
                fields={searchFields}
                filters={filters}
                dropdownOptions={dropdownOptions}
                errors={filterErrors}
                onFilterChange={(fieldId, value) => {
                    handleFilterChange(fieldId, value);
                    // Clear error for this field when user makes a selection
                    setFilterErrors((prev) => {
                        if (!prev[fieldId]) return prev;
                        const next = { ...prev };
                        delete next[fieldId];
                        return next;
                    });
                }}
                onReset={() => {
                    handleReset();
                    setFilterErrors({});
                }}
                onSearch={() => handleSearch(0)}
                loading={loading}
            />

            {hasSearched && (
                <SearchResults
                    headType={headType}
                    headLabel={headMapping.label}
                    columns={tableColumns}
                    records={records}
                    totalPages={totalPages}
                    totalElements={totalElements}
                    currentPage={currentPage}
                    pageSize={pageSize}
                    globalSearch={globalSearch}
                    loading={loading}
                    onGlobalSearchChange={handleGlobalSearchChange}
                    onPageChange={handlePageChange}
                    onPageSizeChange={handlePageSizeChange}
                    onEdit={handleEdit}
                    onCreateNew={handleCreateNew}
                />
            )}
        </div>
    );
};

export default SearchLayout;
