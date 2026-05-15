/**
 * SubMajorHeadScreen.jsx  (updated)
 * src/components/ConfigFormScreens/SubMajorHeadScreen.jsx
 *
 * majorHeadDropdown → GET /valueset/major
 */

import React, { useMemo } from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import { valueSetService } from '../../services/index.js';
import { ensureCurrentOption } from '../../utils/headAdapters.js';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';
import { useDropdownOptions } from '../../hooks/useDropdownOptions.js';

const SubMajorHeadScreen = ({ role, budgetHeadType = 'subMajorHead' }) => {
    const { options: majorOptions, loading: majorLoading } =
        useDropdownOptions('majorHead');

    const integrationConfig = useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById:    valueSetService.fetchById,
        submitAction: ({ userId, payload, files }) => valueSetService.submitAction({ userId, payload, files }),

        getFieldOverrides: ({ field, formData }) => {
            if (field.id === 'majorHeadDropdown') {
                return {
                    options:    ensureCurrentOption(majorOptions, formData.majorHeadDropdown),
                    helperText: majorLoading ? 'Loading major heads…' : field.helperText,
                    disabled:   majorLoading,
                };
            }
            return {};
        },
    }), [budgetHeadType, role, majorOptions, majorLoading]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

export default SubMajorHeadScreen;