import React from 'react';
import { FormControl, MenuItem, Select } from '@mui/material';
import { MdAddCircleOutline, MdKeyboardArrowDown, MdOutlineKeyboardArrowDown, MdOutlineRefresh, MdSearch } from 'react-icons/md';
import { Button } from '../../../../components/ui/Button';
import { InputField } from '../../../../components/ui/InputField';
import WorklistDateField from '../WorklistDateField.jsx';
import './WorklistFilters.css';

const WorklistFilters = ({
    filters,
    statusOptions,
    pageSize,
    isCreator,
    createLabel,
    onFilterChange,
    onPageSizeChange,
    onClear,
    onCreate,
}) => {
    return (
        <div className="worklist-filters">
            <div className="worklist-filters__row">
                <label className="worklist-filters__search">
                    <MdSearch />
                    <input
                        type="text"
                        value={filters.search}
                        onChange={(event) => onFilterChange('search', event.target.value)}
                        placeholder="Search"
                    />
                </label>

                <div className="worklist-filters__actions">
                    <WorklistDateField
                        value={filters.fromDate}
                        placeholder="From Date"
                        onChange={(value) => onFilterChange('fromDate', value)}
                    />

                    <WorklistDateField
                        value={filters.toDate}
                        placeholder="To Date"
                        onChange={(value) => onFilterChange('toDate', value)}
                    />

                    <div className="worklist-filters__status-field">
                        <InputField
                            type="dropdown"
                            value={filters.status}
                            onChange={(value) => onFilterChange('status', value)}
                            options={statusOptions}
                            placeholder="Status"
                            fullWidth
                        />
                    </div>

                    <Button
                        type="button"
                        variant="secondary"
                        icon={MdOutlineRefresh}
                        size="medium"
                        onClick={onClear}
                        sx={{
                            height: '44px',
                            borderRadius: '12px',
                            padding: '0 18px',
                            fontSize: '13px',
                            fontWeight: 600,
                        }}
                    >
                        Clear Filters
                    </Button>
                </div>
            </div>

            <div className="worklist-filters__row worklist-filters__row--footer">
                <label className="worklist-filters__page-size">
                    <FormControl size="small" className="worklist-filters__page-size-control">
                        <Select
                            value={pageSize}
                            onChange={(event) => onPageSizeChange(Number(event.target.value))}
                            IconComponent={MdKeyboardArrowDown}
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
                                backgroundColor: '#F2F2F2',
                                fontSize: '14px',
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
                                    color: 'var(--color-grey-800)',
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
                    <span>Entry per page</span>
                </label>

                {isCreator && (
                    <Button
                        type="button"
                        variant="primary"
                        icon={MdAddCircleOutline}
                        iconPosition="end"
                        size="medium"
                        onClick={onCreate}
                        sx={{
                            height: '44px',
                            borderRadius: '12px',
                            padding: '0 20px',
                            fontSize: '13px',
                            fontWeight: 600,
                        }}
                    >
                        {createLabel}
                    </Button>
                )}
            </div>
        </div>
    );
};

export default WorklistFilters;
