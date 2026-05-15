/**
 * Budget Expenditure feature – public API.
 *
 * Pages and other features should import from this barrel rather than reaching
 * into the internal `components/` or `data/` directories.
 */

export { SmartBudgetGrid } from './components/grid/SmartBudgetGrid';
export { TableBudgetGrid } from './components/grid/TableBudgetGrid';
export { BCODashboard } from './components/bco/BCODashboard';
export { DDODashboard } from './components/ddo/DDODashboard';
export { DDOVerifierDashboard } from './components/ddo/DDOVerifierDashboard';
export { DDOApproverDashboard } from './components/ddo/DDOApproverDashboard';
export { EstimationForm } from './components/ddo/EstimationForm';

export {
    MOCK_BUDGET_LINE_ITEMS,
    MOCK_ESTIMATIONS,
    MOCK_HISTORICAL_DATA,
    MOCK_AUDIT_TRAIL,
    formatCurrency,
    getUniqueSchemesFromBudgetLines,
    getBudgetLineItemById,
    getHistoricalDataByBudgetLineId,
    getEstimationsByRole,
    getAuditTrailByBudgetLineId,
    getDDOSubmissionsByBudgetLine,
    getAllDDOSubmissions,
    getSchemeViews,
    getDDOList,
    calculateTotalExpected,
    calculatePercentageDeviation,
} from './data/mockData';
