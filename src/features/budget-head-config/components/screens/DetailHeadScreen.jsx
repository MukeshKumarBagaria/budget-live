/**
 * DetailHeadScreen.jsx  (updated)
 * src/components/ConfigFormScreens/DetailHeadScreen.jsx
 *
 * objectHeadDropdown → GET /valueset/object
 */

import React, { useMemo } from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import { valueSetService } from '../../services/index.js';
import { ensureCurrentOption } from '../../utils/headAdapters.js';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';
import { useDropdownOptions } from '../../hooks/useDropdownOptions.js';

const DetailHeadScreen = ({ role, budgetHeadType = 'detailHead' }) => {
    const { options: objectOptions, loading: objectLoading } =
        useDropdownOptions('objectHead');

    const integrationConfig = useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById:    valueSetService.fetchById,
        submitAction: ({ userId, payload, files }) => valueSetService.submitAction({ userId, payload, files }),

        getFieldOverrides: ({ field, formData }) => {
            if (field.id === 'objectHeadDropdown') {
                return {
                    options:    ensureCurrentOption(objectOptions, formData.objectHeadDropdown),
                    helperText: objectLoading ? 'Loading object heads…' : field.helperText,
                    disabled:   objectLoading,
                };
            }
            return {};
        },
    }), [budgetHeadType, role, objectOptions, objectLoading]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

export default DetailHeadScreen;