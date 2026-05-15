import React from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import {valueSetService} from '../../services';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';

const SegmentHeadScreen = ({ role, budgetHeadType = 'segmentHead' }) => {
    const integrationConfig = React.useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById: valueSetService.fetchById,
        submitAction: ({ userId, payload, files }) => valueSetService.submitAction({ userId, payload, files }),

    }), [budgetHeadType, role]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

export default SegmentHeadScreen;