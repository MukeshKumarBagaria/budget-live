import { combineReducers } from '@reduxjs/toolkit';

import { bcoBudgetExpenditureReducer } from './bcoBudgetExpenditure';
import { ddoBudgetExpenditureReducer } from './ddoBudgetExpenditure';

/**
 * Budget Estimation process — all expenditure estimation sub-processes.
 *
 * Current:
 * - ddoBudgetExpenditure — DDO creator / verifier / approver
 *
 * Planned (add reducers + slices alongside ddo):
 * - bcoBudgetExpenditure — BCO consolidation
 * - adminBudgetExpenditure
 * - fdBudgetExpenditure
 */
export const budgetEstimationReducer = combineReducers({
    ddoBudgetExpenditure: ddoBudgetExpenditureReducer,
    bcoBudgetExpenditure: bcoBudgetExpenditureReducer,
});

export * from './ddoBudgetExpenditure';
export * from './bcoBudgetExpenditure';
