import { combineReducers } from '@reduxjs/toolkit';

import { budgetEstimationReducer } from './budgetEstimation';

/**
 * Process-oriented Redux namespace.
 *
 * processes.budgetEstimation — budget estimation workflow(s)
 * (extend with other top-level processes as the app grows)
 */
export const processesReducer = combineReducers({
    budgetEstimation: budgetEstimationReducer,
});

export default processesReducer;
