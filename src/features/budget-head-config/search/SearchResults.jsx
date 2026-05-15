/**
 * SearchResults.jsx
 * ─────────────────────────────────────────────────────────────────
 * Bottom section of the Search page — results DataTable with
 * global search, page size, and edit actions.
 *
 * Shows empty state with "Create New" button when no results found.
 */

import React from 'react';
import { MdSearch, MdEdit, MdOutlineKeyboardArrowDown } from 'react-icons/md';
import { FormControl, MenuItem, Select } from '@mui/material';
import { DataTable } from '../../../components/ui/DataTable';
import { Button } from '../../../components/ui/Button';
import Pagination from '../../../components/ui/Pagination/Pagination.jsx';
import EmptyStateAction from './EmptyStateAction.jsx';
import { renderActiveFlag } from '../utils/searchConfig.jsx';

const SearchResults = ({
    headType,
    headLabel,
    columns,
    records,
    totalPages,
    totalElements,
    currentPage,
    pageSize,
    globalSearch,
    loading,
    onGlobalSearchChange,
    onPageChange,
    onPageSizeChange,
    onEdit,
    onCreateNew,
}) => {
    // Build full columns with active flag and action
    const fullColumns = [
        ...columns,
        {
            key: 'activeFlag',
            label: 'Active Flag',
            render: (value) => renderActiveFlag(value),
        },
        {
            key: 'action',
            label: 'Action',
            render: (_, row) => (
                <Button
                    type="button"
                    variant="primary"
                    size="xs"
                    icon={MdEdit}
                    iconPosition="start"
                    onClick={() => onEdit(row)}
                >
                    Edit
                </Button>
            ),
        },
    ];

    return (
        <div className="search-results">
            {/* Header: title, search, page size */}
            <div className="search-results__header">
                <div className="search-results__title-block">
                    <h3 className="search-results__title">Search Results</h3>
                    <p className="search-results__count">
                        {totalElements > 0
                            ? `Showing ${records.length} of ${totalElements} records`
                            : 'No records found'}
                    </p>
                </div>

                {/* Global search input */}
                <label className="search-results__search">
                    <MdSearch />
                    <input
                        type="text"
                        value={globalSearch}
                        onChange={(e) => onGlobalSearchChange(e.target.value)}
                        placeholder="Search within results..."
                    />
                </label>

                {/* Page size selector */}
                <label className="search-results__page-size">
                    <FormControl size="small" className="search-results__page-size-control">
                        <Select
                            value={pageSize}
                            onChange={(e) => onPageSizeChange(Number(e.target.value))}
                            IconComponent={MdOutlineKeyboardArrowDown}
                            MenuProps={{
                                PaperProps: {
                                    sx: {
                                        mt: 1,
                                        borderRadius: '12px',
                                        boxShadow: '0 12px 24px rgba(19, 41, 57, 0.12)',
                                    },
                                },
                            }}
                            sx={{
                                height: '44px',
                                minWidth: '72px',
                                borderRadius: '12px',
                                backgroundColor: '#f3f3f3',
                                fontSize: '13px',
                                fontWeight: 600,
                                color: 'var(--color-grey-800)',
                                '& .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'transparent',
                                },
                                '&:hover .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'transparent',
                                },
                                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                                    borderColor: 'var(--color-blue-500)',
                                    borderWidth: '1.5px',
                                },
                                '& .MuiSelect-select': {
                                    py: 0,
                                    px: '14px',
                                    display: 'flex',
                                    alignItems: 'center',
                                },
                                '& .MuiSelect-icon': {
                                    color: 'var(--color-grey-600)',
                                    right: '10px',
                                    fontSize: '20px',
                                },
                            }}
                        >
                            {[10, 20, 50].map((option) => (
                                <MenuItem key={option} value={option}>
                                    {option}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                    <span>per page</span>
                </label>
            </div>

            {/* Table or Empty State */}
            {loading ? (
                <div className="search-results__loading">Loading results...</div>
            ) : records.length === 0 ? (
                <EmptyStateAction
                    searchTerm={globalSearch}
                    headLabel={headLabel}
                    onCreateNew={onCreateNew}
                />
            ) : (
                <DataTable
                    columns={fullColumns}
                    data={records}
                    emptyMessage="No records found. Try adjusting your search filters."
                />
            )}

            {/* Pagination */}
            {totalPages > 1 && (
                <Pagination
                    currentPage={currentPage + 1}
                    totalPages={totalPages}
                    onChange={(page) => onPageChange(page - 1)}
                />
            )}
        </div>
    );
};

export default SearchResults;
