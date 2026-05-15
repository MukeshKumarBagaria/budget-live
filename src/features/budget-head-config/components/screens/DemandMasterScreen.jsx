/**
 * DemandMasterScreen.jsx  (updated)
 * src/components/ConfigFormScreens/DemandMasterScreen.jsx
 *
 * bookNo dropdown → GET /bookNo/fetch
 */

import React, { useMemo } from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import { valueSetService } from '../../services/index.js';
import { ensureCurrentOption } from '../../utils/headAdapters.js';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';
import { validateDemandNo } from '../../utils/headConfig.js';
import { useDropdownOptions } from '../../hooks/useDropdownOptions.js';

const DemandMasterScreen = ({ role, budgetHeadType = 'demandMaster' }) => {
    const { options: bookNoOptions, loading: bookNoLoading } =
        useDropdownOptions('bookNo');

    const integrationConfig = useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById: valueSetService.fetchById,
        submitAction: ({ userId, payload, files }) =>
            valueSetService.submitAction({ userId, payload, files }),
        getFieldOverrides: ({ field, formData }) => {
            // Dynamic field type, placeholder, and helper text for demandNo based on demandType
            if (field.id === 'demandNo') {
                const demandType = formData.demandType || 'voted';
                if (demandType === 'voted') {
                    return {
                        type: 'digit',
                        digitLimit: 3,
                        placeholder: 'Enter 3 digit demand number',
                        helperText: '',
                    };
                } else if (demandType === 'charged') {
                    return {
                        type: 'text',
                        placeholder: '., @, %, & etc.',
                        helperText: 'Only special characters allowed',
                        maxLength: 3,
                    };
                }
            }
            if (field.id === 'bookNo') {
                return {
                    options: ensureCurrentOption(bookNoOptions, formData.bookNo),
                    helperText: bookNoLoading ? 'Loading book numbers…' : field.helperText,
                    disabled: bookNoLoading,
                };
            }
            return {};
        },
        validateField: ({ field, value, formData }) => {
            // Custom validation for demandNo based on demandType
            if (field.id === 'demandNo') {
                const demandType = formData.demandType || 'voted';
                return validateDemandNo(value, demandType);
            }
            return null; // No custom error, proceed with normal validation
        },
    }), [budgetHeadType, role, bookNoOptions, bookNoLoading]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

export default DemandMasterScreen;