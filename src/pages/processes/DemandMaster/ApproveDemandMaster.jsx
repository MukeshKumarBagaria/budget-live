import React from 'react';
import DemandMasterScreen from '../../../features/budget-head-config/components/screens/DemandMasterScreen';

/**
 * Approver screen — all fields fetched/readonly
 * Actions: Approve, Reject, Return
 */
const ApproveDemandMaster = () => <DemandMasterScreen role="approver" budgetHeadType="demandMaster"/>;

export default ApproveDemandMaster;
