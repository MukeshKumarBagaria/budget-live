import React from 'react';
import BudgetHeadScreen from '../BudgetHeadScreen.jsx';
import { bookNoService } from '../../services/index.js';
import { createHeadScreenConfig } from '../../utils/headScreenConfig.js';

const BookNoScreen = ({ role, budgetHeadType = 'bookNo' }) => {
    const integrationConfig = React.useMemo(() => createHeadScreenConfig({
        budgetHeadType,
        role,
        requiresRecordIdForReview: true,
        fetchById: bookNoService.fetchById,
        submitAction: ({ userId, payload, files }) => bookNoService.submitAction({ userId, payload, files }),
    }), [budgetHeadType, role]);

    return (
        <BudgetHeadScreen
            role={role}
            budgetHeadType={budgetHeadType}
            integrationConfig={integrationConfig}
        />
    );
};

export default BookNoScreen;
