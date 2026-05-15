/**
 * MajorHeadScreen.jsx  (updated)
 * src/components/ConfigFormScreens/MajorHeadScreen.jsx
 *
 * Sector options  → GET /valueset/sector
 * Sub Sector opts → GET /valueset/subsector?sectorCode=<code>
 */

import React, { useState, useRef, useMemo } from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import { valueSetService } from '../../services/index.js';
import { ensureCurrentOption } from '../../utils/headAdapters.js';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';
import { useDropdownOptions } from '../../hooks/useDropdownOptions.js';

// ─── Inner component — re-renders with formData, tracks parent selection ──────
const MajorHeadScreenInner = ({ role, budgetHeadType }) => {
    // Track which sector is currently selected so we can drive the sub-sector fetch
    const [selectedSector, setSelectedSector] = useState('');
    const subSectorOptionsRef = useRef([]);

    const { options: sectorOptions,    loading: sectorLoading    } = useDropdownOptions('sector');
    const { options: subSectorOptions, loading: subSectorLoading } = useDropdownOptions('subSector', selectedSector || null);

    // Keep ref current so the getFieldOverrides closure always reads the latest list
    subSectorOptionsRef.current = subSectorOptions;

    const integrationConfig = useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById:    valueSetService.fetchById,
        submitAction: ({ userId, payload, files }) => valueSetService.submitAction({ userId, payload, files }),

        getFieldOverrides: ({ field, formData }) => {
            // ── Sector ────────────────────────────────────────────────────────
            if (field.id === 'sectorName') {
                // Sync selected sector into state so sub-sector hook re-fetches
                if (formData.sectorName !== selectedSector) {
                    Promise.resolve().then(() => setSelectedSector(formData.sectorName ?? ''));
                }
                return {
                    options:    ensureCurrentOption(sectorOptions, formData.sectorName),
                    helperText: sectorLoading ? 'Loading sectors…' : field.helperText,
                    disabled:   sectorLoading,
                };
            }

            // ── Sub Sector ────────────────────────────────────────────────────
            if (field.id === 'subSectorName') {
                return {
                    options:    ensureCurrentOption(subSectorOptionsRef.current, formData.subSectorName),
                    disabled:   !formData.sectorName || subSectorLoading,
                    // helperText: !formData.sectorName
                    //     ? 'Select Sector first.'
                    //     : subSectorLoading
                    //     ? 'Loading sub sectors…'
                    //     : field.helperText,
                };
            }

            return {};
        },

        validateField: ({ field, value, formData }) => {
            if (field.id === 'subSectorName' && formData.sectorName && !value) {
                return 'Sub Sector Name is required once a sector is selected.';
            }
            return '';
        },
    // Rebuild when options or loading states change so getFieldOverrides stays fresh
    // eslint-disable-next-line react-hooks/exhaustive-deps
    }), [budgetHeadType, role, sectorOptions, sectorLoading, subSectorOptions, subSectorLoading, selectedSector]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

const MajorHeadScreen = ({ role, budgetHeadType = 'majorHead' }) => (
    <MajorHeadScreenInner role={role} budgetHeadType={budgetHeadType} />
);

export default MajorHeadScreen;