/**
 * SearchFilters.jsx
 * ─────────────────────────────────────────────────────────────────
 * Top section of the Search page — filter form with dynamic fields.
 * Renders search fields from searchConfig.js using InputField.
 */

import React from 'react';
import { MdOutlineCheckCircleOutline } from 'react-icons/md';

import { InputField } from '../../../components/ui/InputField';
import { Button } from '../../../components/ui/Button';
import StatusIcon from '../../../components/ui/StatusIcon/StatusIcon.jsx';

const SearchFilters = ({
    fields,
    filters,
    dropdownOptions,
    errors = {},
    onFilterChange,
    onReset,
    onSearch,
    loading,
}) => {
    // Grid columns: 3 or 4 based on non-radio field count
    const nonRadioCount = fields.filter((f) => f.type !== 'radio').length;
    const gridCols = nonRadioCount <= 3 ? 3 : 4;
    const gridClass = `search-filters__grid search-filters__grid--${gridCols}`;

    const resolveOptions = (field) => {
        if (field.loadFromMaster && dropdownOptions[field.id]) {
            return dropdownOptions[field.id];
        }
        return field.options || [];
    };

    /** Returns true when a dependent field should be disabled (parent not yet selected) */
    const isDependentDisabled = (field) => {
        if (!field.dependsOn) return false;
        return !filters[field.dependsOn];
    };

    /** Helper text shown when a dependent field is disabled */
    const getDependentHelper = (field) => {
        if (!isDependentDisabled(field)) return undefined;
        const parentField = fields.find((f) => f.id === field.dependsOn);
        const parentLabel = parentField?.label || field.dependsOn;
        return `Select ${parentLabel} first`;
    };

    /** Validate field value against type rules */
    const validateFieldValue = (field, value) => {
        if (!value) return null; // No validation error for empty values

        // Type-specific validation
        if (field.type === 'digit' && field.digitLimit) {
            // Digits are already sanitized by InputField, just check length
            if (value.length > field.digitLimit) {
                return `Maximum ${field.digitLimit} digits allowed`;
            }
        }

        // Pattern validation (for text fields with validation rules)
        if (field.validation && field.validation.pattern) {
            if (!field.validation.pattern.test(value)) {
                return field.validation.message || 'Invalid format';
            }
        }

        return null;
    };

    return (
        <div className="search-filters">
            {/* Info notification */}
            <div className="search-filters__info">
                <div className='flex items-center gap-3'>

                <StatusIcon icon={MdOutlineCheckCircleOutline} tone="info" />
                    <p className="search-filters__info-title">Search Guide</p>
                </div>
                <div>
                    <p className="search-filters__info-text">
                        You can search using any of the fields below. Fill in one or more fields and click Search.
                    </p>
                </div>
            </div>

            {/* Single grid — all fields; radio fields span 2 columns */}
            <div className={gridClass}>
                {fields.map((field) => {
                    const fieldError = errors[field.id];
                    const isRadio = field.type === 'radio';
                    const currentValue = filters[field.id] ?? '';
                    const validationError = validateFieldValue(field, currentValue);
                    const hasError = Boolean(fieldError || validationError);
                    const helperMsg = fieldError || validationError || getDependentHelper(field);

                    return (
                        <div
                            key={field.id}
                            className={isRadio ? 'search-filters__radio-cell' : undefined}
                        >
                            <InputField
                                type={field.type}
                                label={field.label}
                                placeholder={field.placeholder}
                                value={currentValue}
                                onChange={(value) => onFilterChange(field.id, value)}
                                options={resolveOptions(field)}
                                digitLimit={field.digitLimit}
                                disabled={isDependentDisabled(field)}
                                error={hasError}
                                helperText={helperMsg}
                                required={field.required}
                                fullWidth={!isRadio}
                            />
                        </div>
                    );
                })}
            </div>

            {/* Action buttons */}
            <div className="search-filters__actions">
                <Button
                    type="button"
                    variant="reset"
                    size="md"
                    onClick={onReset}
                    disabled={loading}
                >
                    Reset
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    size="md"
                    onClick={onSearch}
                    disabled={loading}
                >
                    {loading ? 'Searching...' : 'Search'}
                </Button>
            </div>
        </div>
    );
};

export default SearchFilters;
