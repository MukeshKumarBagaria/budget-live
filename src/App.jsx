import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useCurrentUser } from './hooks/useCurrentUser';

import { MainLayout } from './components/Layout';
import Login from './pages/Login';
import NotFound from './pages/NotFound';
import { SharedToaster } from './components/ui/Toast';

import {
    CreateDemandMaster,
    VerifyDemandMaster,
    ApproveDemandMaster,
} from './pages/processes/DemandMaster';

import {
    CreateMajorHead,
    VerifyMajorHead,
    ApproveMajorHead,
} from './pages/processes/MajorHeadMaster';

import {
    CreateSubMajorHead,
    VerifySubMajorHead,
    ApproveSubMajorHead,
} from './pages/processes/SubMajorHeadMaster';

import {
    CreateMinorHead,
    VerifyMinorHead,
    ApproveMinorHead,
} from './pages/processes/MinorHeadMaster';

import {
    CreateObjectHead,
    VerifyObjectHead,
    ApproveObjectHead,
} from './pages/processes/ObjectHeadMaster';

import {
    CreateDetailHead,
    VerifyDetailHead,
    ApproveDetailHead,
} from './pages/processes/DetailHeadMaster';

import {
    CreateBookNo,
    VerifyBookNo,
    ApproveBookNo,
} from './pages/processes/BookNoMaster';

import {
    CreateSegmentHead,
    VerifySegmentHead,
    ApproveSegmentHead,
} from "./pages/processes/SegmentHeadMaster";
import {
    CreateBudgetExpenditure,
    VerifyBudgetExpenditure,
    ApproveBudgetExpenditure,
    BCOCreatorBudgetExpenditure,
} from "./pages/processes/BudgetExpenditure";

import BCOSupplementaryCreator from './pages/processes/SupplementaryBudget/BCOSupplementaryCreator';
import BCOSupplementaryEstimate from './pages/processes/SupplementaryBudget/BCOSupplementaryEstimate';

import BudgetWorklistPage from './pages/BudgetWorklistPage';
import BudgetSearchPage from './pages/BudgetSearchPage';

// Demo UI Gallery
import UIComponentsGallery from './pages/Demo/UIComponentsGallery';

const ProtectedRoute = ({ children, allowedRoles }) => {
    const { role } = useCurrentUser();
    const location = useLocation();

    if (!localStorage.getItem('user')) {
        return <Navigate to="/login" replace state={{ from: location }} />;
    }

    if (allowedRoles && !allowedRoles.includes(role)) {
        return <Navigate to="/worklist/demand-head" replace />;
    }

    return children;
};

const AuthRoute = ({ children }) => {
    if (localStorage.getItem('user')) {
        return <Navigate to="/worklist/demand-head" replace />;
    }
    return children;
};

// ✅ NEW: Root Redirect Handler
// const RootRedirect = () => {
//     const isLoggedIn = !!localStorage.getItem('user');

//     return (
//         <Navigate
//             to={isLoggedIn ? "/worklist/demand-head" : "/login"}
//             replace
//         />
//     );
// };


function App() {
    const configuredBase = import.meta.env.VITE_BASE_PATH || '/budget';
    const normalizedBase = configuredBase.endsWith('/') && configuredBase.length > 1
        ? configuredBase.slice(0, -1)
        : configuredBase;

    return (
        <BrowserRouter basename={normalizedBase}>
            <SharedToaster />
            <Routes>
                {/* ✅ Root Route */}
                {/* <Route path="/" element={<RootRedirect />} /> */}
                {/* Login Route */}
                <Route path="/login" element={<AuthRoute><Login /></AuthRoute>} />

                <Route path="" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>

                    {/* UI Demo Gallery */}
                    <Route path="/ui-gallery" element={<UIComponentsGallery />} />
                    <Route path="/worklist" element={<Navigate to="/worklist/demand-head" replace />} />

                    {/* Worklist Route with dynamic headType */}
                    <Route path="/worklist/:headType" element={<BudgetWorklistPage />} />
                    <Route path="/search-update/:headType" element={<BudgetSearchPage />} />

                    {/* Demand Master */}
                    <Route path="/demand-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateDemandMaster /></ProtectedRoute>} />
                    <Route path="/demand-master/verify" element={<VerifyDemandMaster />} />
                    <Route path="/demand-master/approve" element={<ApproveDemandMaster />} />

                    {/* Major Head Master */}
                    <Route path="/major-head-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateMajorHead /></ProtectedRoute>} />
                    <Route path="/major-head-master/verify" element={<VerifyMajorHead />} />
                    <Route path="/major-head-master/approve" element={<ApproveMajorHead />} />

                    {/* Sub Major Head Master */}
                    <Route path="/sub-major-head-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateSubMajorHead /></ProtectedRoute>} />
                    <Route path="/sub-major-head-master/verify" element={<VerifySubMajorHead />} />
                    <Route path="/sub-major-head-master/approve" element={<ApproveSubMajorHead />} />

                    {/* Minor Head Master */}
                    <Route path="/minor-head-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateMinorHead /></ProtectedRoute>} />
                    <Route path="/minor-head-master/verify" element={<VerifyMinorHead />} />
                    <Route path="/minor-head-master/approve" element={<ApproveMinorHead />} />

                    {/* Object Code Master */}
                    <Route path="/object-code-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateObjectHead /></ProtectedRoute>} />
                    <Route path="/object-code-master/verify" element={<VerifyObjectHead />} />
                    <Route path="/object-code-master/approve" element={<ApproveObjectHead />} />

                    {/* Detail Head Master */}
                    <Route path="/detail-head-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateDetailHead /></ProtectedRoute>} />
                    <Route path="/detail-head-master/verify" element={<VerifyDetailHead />} />
                    <Route path="/detail-head-master/approve" element={<ApproveDetailHead />} />

                    {/* Book Number Master */}
                    <Route path="/book-no-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateBookNo /></ProtectedRoute>} />
                    <Route path="/book-no-master/verify" element={<VerifyBookNo />} />
                    <Route path="/book-no-master/approve" element={<ApproveBookNo />} />

                    {/* Segment Code Master */}
                    <Route path="/segment-code-master/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateSegmentHead /></ProtectedRoute>} />
                    <Route path="/segment-code-master/verify" element={<VerifySegmentHead />} />
                    <Route path="/segment-code-master/approve" element={<ApproveSegmentHead />} />

                    {/* Budget Expenditure */}
                    <Route path="/budget-expenditure" element={<Navigate to="/budget-expenditure/create" replace />} />
                    <Route path="/budget-expenditure/create" element={<ProtectedRoute allowedRoles={['creator']}><CreateBudgetExpenditure /></ProtectedRoute>} />
                    <Route path="/budget-expenditure/verify" element={<VerifyBudgetExpenditure />} />
                    <Route path="/budget-expenditure/approve" element={<ApproveBudgetExpenditure />} />
                    <Route path="/budget-expenditure/bco-creator" element={<BCOCreatorBudgetExpenditure />} />
                    <Route path="/budget-expenditure/ddo-creator" element={<ProtectedRoute allowedRoles={['creator']}><CreateBudgetExpenditure /></ProtectedRoute>} />
                    <Route path="/budget-expenditure/ddo-verifier" element={<VerifyBudgetExpenditure />} />
                    <Route path="/budget-expenditure/ddo-approver" element={<ApproveBudgetExpenditure />} />

                    {/* Supplementary Budget — starts at BCO level */}
                    <Route path="/supplementary-budget" element={<Navigate to="/supplementary-budget/bco-creator" replace />} />
                    <Route path="/supplementary-budget/bco-creator" element={<BCOSupplementaryCreator />} />
                    <Route path="/supplementary-budget/bco-creator/estimate" element={<BCOSupplementaryEstimate />} />

                    {/* Default Redirect */}
                    <Route index element={<Navigate to="/login" replace />} />

                    {/* 404 Catch-All Route */}
                    <Route path="*" element={<NotFound />} />

                </Route>
            </Routes>
        </BrowserRouter>
    );
}

export default App;
