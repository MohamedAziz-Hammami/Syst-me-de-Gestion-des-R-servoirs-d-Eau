import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { ForgotPasswordPage } from './pages/ForgotPasswordPage';
import { MainDashboard } from './pages/MainDashboard';
import { ReservoirDetailPage } from './pages/ReservoirDetailPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { ProtectedRoute } from './components/ProtectedRoute';
import { OverviewPage } from './pages/OverviewPage';
import { StatisticsPage } from './pages/StatisticsPage';
import { ChartsPage } from './pages/ChartsPage';
import { ChatbotPage } from './pages/ChatbotPage';
import { RealtimePage } from './pages/RealtimePage';
import { UsersPage } from './pages/UsersPage';
import { EmployeesPage } from './pages/EmployeesPage';
import { ReportsPage } from './pages/ReportsPage';
import { InsightsPage } from './pages/InsightsPage';
import { EmployeeDashboardLayout } from './components/layout/EmployeeDashboardLayout';
import { EmployeeDashboardPage } from './pages/EmployeeDashboardPage';
import { EmployeeReservoirsPage } from './pages/EmployeeReservoirsPage';
import { EmployeeEmergencyPage } from './pages/EmployeeEmergencyPage';
import { EmployeeReservoirDetailPage } from './pages/EmployeeReservoirDetailPage';
import HistoriqueActivitesPage from './pages/HistoriqueActivitesPage';
import AdminEmergenciesPage from './pages/AdminEmergenciesPage';
import { PricingPage } from './pages/PricingPage';
import { AboutPage } from './pages/AboutPage';

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/pricing" element={<PricingPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />

          {/* Employee Routes */}
          <Route path="/employee" element={<EmployeeDashboardLayout />}>
            <Route path="dashboard" element={<EmployeeDashboardPage />} />
            <Route path="reservoirs" element={<EmployeeReservoirsPage />} />
            <Route path="reservoir/:id" element={<EmployeeReservoirDetailPage />} />
            <Route path="emergency" element={<EmployeeEmergencyPage />} />
          </Route>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <MainDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/overview"
            element={
              <ProtectedRoute>
                <OverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/statistics"
            element={
              <ProtectedRoute>
                <StatisticsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/charts"
            element={
              <ProtectedRoute>
                <ChartsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/realtime"
            element={
              <ProtectedRoute>
                <RealtimePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/users"
            element={
              <ProtectedRoute>
                <UsersPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/employees"
            element={
              <ProtectedRoute>
                <EmployeesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reports"
            element={
              <ProtectedRoute>
                <ReportsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/insights"
            element={
              <ProtectedRoute>
                <InsightsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/analyse"
            element={
              <ProtectedRoute>
                <ChatbotPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/notifications"
            element={
              <ProtectedRoute>
                <OverviewPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/reservoir/:id"
            element={
              <ProtectedRoute>
                <ReservoirDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/settings"
            element={
              <ProtectedRoute>
                <SettingsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/historique-activites"
            element={
              <ProtectedRoute>
                <HistoriqueActivitesPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/urgences-techniques"
            element={
              <ProtectedRoute>
                <AdminEmergenciesPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Router>
    </ThemeProvider>
  );
}

export default App;
