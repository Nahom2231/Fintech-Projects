import { BrowserRouter, Route, Routes } from "react-router-dom";
import LandingPage from "../pages/LandingPage";
import LoginPage from "../pages/auth/LoginPage";
import SelfOnboardingPage from "../pages/auth/SelfOnboardingPage";
import FaydaCallbackPage from "../pages/auth/FaydaCallbackPage";
import DashboardPage from "../pages/dashboard/DashboardPage";
import AccountsPage from "../pages/accounts/AccountsPage";
import TransferPage from "../pages/transfer/TransferPage";
import TransactionsPage from "../pages/transactions/TransactionsPage";
import KycStatusPage from "../pages/profile/kycStatusPage";
import ProfilePage from "../pages/profile/ProfilePage";
import AccountStatementPage from "../pages/statements/AccountStatementPage";
import MiniStatementPage from "../pages/statements/MiniStatementPage";
import OtpVerificationPage from "../pages/verification/OtpVerificationPage";
import SecurityShieldPage from "../pages/security/SecurityShieldPage";
import NotFoundPage from "../pages/NotFoundPage";
import DashboardLayout from "../components/layouts/DashboardLayout";
import ProtectedRoute from "./ProtectedRoute";

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/self-onboard" element={<SelfOnboardingPage />} />
        <Route path="/fayda/callback" element={<FaydaCallbackPage />} />

        {/* Protected Retail Banking Routes */}
        <Route
          element={
            <ProtectedRoute>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/accounts" element={<AccountsPage />} />
          <Route path="/transfers" element={<TransferPage />} />
          <Route path="/transactions" element={<TransactionsPage />} />
          <Route path="/statement" element={<AccountStatementPage />} />
          <Route path="/mini-statement" element={<MiniStatementPage />} />
          <Route path="/verification" element={<OtpVerificationPage />} />
          <Route path="/security" element={<SecurityShieldPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/kyc" element={<KycStatusPage />} />
          <Route path="/kyc-status" element={<KycStatusPage />} />
        </Route>

        {/* 404 Catch All */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
