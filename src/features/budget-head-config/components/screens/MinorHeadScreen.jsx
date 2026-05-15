/**
 * MinorHeadScreen.jsx  (updated)
 * src/components/ConfigFormScreens/MinorHeadScreen.jsx
 *
 * majorHeadDropdown    → GET /valueset/major
 * subMajorHeadDropdown → GET /valueset/submajor?majorCode=<code>
 */

import React, { useState, useRef, useMemo } from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import { valueSetService } from '../../services/index.js';
import { ensureCurrentOption } from '../../utils/headAdapters.js';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';
import { useDropdownOptions } from '../../hooks/useDropdownOptions.js';

const MinorHeadScreenInner = ({ role, budgetHeadType }) => {
    const [selectedMajor, setSelectedMajor] = useState('');
    const subMajorOptionsRef = useRef([]);

    const { options: majorOptions,    loading: majorLoading    } = useDropdownOptions('majorHead');
    const { options: subMajorOptions, loading: subMajorLoading } = useDropdownOptions('subMajorHead', selectedMajor || null);

    subMajorOptionsRef.current = subMajorOptions;

    const integrationConfig = useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById:    valueSetService.fetchById,
        submitAction: ({ userId, payload, files }) => valueSetService.submitAction({ userId, payload, files }),

        getFieldOverrides: ({ field, formData }) => {
            // ── Major Head ────────────────────────────────────────────────────
            if (field.id === 'majorHeadDropdown') {
                if (formData.majorHeadDropdown !== selectedMajor) {
                    Promise.resolve().then(() => setSelectedMajor(formData.majorHeadDropdown ?? ''));
                }
                return {
                    options:    ensureCurrentOption(majorOptions, formData.majorHeadDropdown),
                    helperText: majorLoading ? 'Loading major heads…' : field.helperText,
                    disabled:   majorLoading,
                };
            }

            // ── Sub Major Head ────────────────────────────────────────────────
            if (field.id === 'subMajorHeadDropdown') {
                return {
                    options:    ensureCurrentOption(subMajorOptionsRef.current, formData.subMajorHeadDropdown),
                    disabled:   !formData.majorHeadDropdown || subMajorLoading,
                    helperText: !formData.majorHeadDropdown
                        ? 'Select Major Head first.'
                        : subMajorLoading
                        ? 'Loading sub major heads…'
                        : field.helperText,
                };
            }

            return {};
        },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [budgetHeadType, role, majorOptions, majorLoading, subMajorOptions, subMajorLoading, selectedMajor]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

const MinorHeadScreen = ({ role, budgetHeadType = 'minorHead' }) => (
    <MinorHeadScreenInner role={role} budgetHeadType={budgetHeadType} />
);

export default MinorHeadScreen;