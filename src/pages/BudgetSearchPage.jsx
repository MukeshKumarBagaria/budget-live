import React from 'react';
import { SearchLayout } from '../features/budget-head-config/search';

/**
 * BudgetSearchPage — Page wrapper for the Search & Update screen.
 * Renders the SearchLayout for the current head type (from URL params).
 */
const BudgetSearchPage = () => {
    return <SearchLayout />;
};

export default BudgetSearchPage;
