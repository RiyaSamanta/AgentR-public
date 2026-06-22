import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext';
import { ProtectedRoute } from './components/ProtectedRoute';
import { AdminRoute } from './components/AdminRoute';
import { AppLayout } from './components/layout/AppLayout';
import { AdminLayout } from './components/layout/AdminLayout';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { CreateProjectPage } from './pages/CreateProjectPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ProjectPapersPage } from './pages/ProjectPapersPage';
import { PaperDetailPage } from './pages/PaperDetailPage';
import { CreditsPage } from './pages/CreditsPage';
import { WalletHistoryPage } from './pages/CreditsPage/WalletHistoryPage';
import { UsageBreakdownPage } from './pages/CreditsPage/UsageBreakdownPage';
import { BuyCreditsPage } from './pages/CreditsPage/BuyCreditsPage';
import { JobsPage } from './pages/JobsPage';
import { ProfilePage } from './pages/ProfilePage/ProfilePage';
import { AdminLoginPage } from './pages/admin/AdminLoginPage';
import { AdminDashboardPage } from './pages/admin/DashboardPage';
import { AdminModelPricingPage } from './pages/admin/ModelPricingPage';
import { AdminSystemConfigPage } from './pages/admin/SystemConfigPage';
import { AdminBillingAllMonthlyPage, AdminBillingUserMonthlyPage } from './pages/admin/BillingPage';
import { AdminCreditsPage, AdminRechargeCreditsPage, AdminDeductCreditsPage, AdminUserTransactionsPage } from './pages/admin/CreditsPage';

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={
        isAuthenticated ? <Navigate to="/" replace /> : <LoginPage />
      } />

      <Route path="/register" element={
        isAuthenticated ? <Navigate to="/" replace /> : <RegisterPage />
      } />

      <Route path="/verify-email" element={<VerifyEmailPage />} />

      <Route path="/forgot-password" element={<ForgotPasswordPage />} />

      <Route path="/reset-password" element={<ResetPasswordPage />} />

      {/* Root: landing for guests, app for authenticated users */}
      <Route path="/" element={
        isAuthenticated ? <Navigate to="/projects" replace /> : <LandingPage />
      } />

      <Route path="/projects" element={
        <ProtectedRoute>
          <AppLayout>
            <ProjectsPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/projects/new" element={
        <ProtectedRoute>
          <AppLayout>
            <CreateProjectPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/projects/:id" element={
        <ProtectedRoute>
          <AppLayout>
            <ProjectDetailPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/projects/:id/papers" element={
        <ProtectedRoute>
          <AppLayout>
            <ProjectPapersPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/projects/:id/papers/:paperId" element={
        <ProtectedRoute>
          <AppLayout>
            <PaperDetailPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/credits" element={
        <ProtectedRoute>
          <AppLayout>
            <CreditsPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/credits/wallet" element={
        <ProtectedRoute>
          <AppLayout>
            <WalletHistoryPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/credits/usage" element={
        <ProtectedRoute>
          <AppLayout>
            <UsageBreakdownPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/credits/buy" element={
        <ProtectedRoute>
          <AppLayout>
            <BuyCreditsPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/jobs" element={
        <ProtectedRoute>
          <AppLayout>
            <JobsPage />
          </AppLayout>
        </ProtectedRoute>
      } />

      <Route path="/profile" element={
        <ProtectedRoute>
          <AppLayout>
            <ProfilePage />
          </AppLayout>
        </ProtectedRoute>
      } />

      {/* Admin Login — public, no layout */}
      <Route path="/admin/login" element={<AdminLoginPage />} />

      {/* Admin protected routes — AdminRoute guard + AdminLayout */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<Navigate to="/admin/dashboard" replace />} />
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="pricing" element={<AdminModelPricingPage />} />
        <Route path="config" element={<AdminSystemConfigPage />} />
        <Route path="billing/all-monthly" element={<AdminBillingAllMonthlyPage />} />
        <Route path="billing/user-monthly" element={<AdminBillingUserMonthlyPage />} />
        <Route path="credits" element={<AdminCreditsPage />} />
        <Route path="credits/recharge" element={<AdminRechargeCreditsPage />} />
        <Route path="credits/deduct" element={<AdminDeductCreditsPage />} />
        <Route path="credits/user-transactions" element={<AdminUserTransactionsPage />} />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
