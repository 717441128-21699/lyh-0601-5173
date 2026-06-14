import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ConfigProvider, App as AntdApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import LoginPage from '@/pages/login/LoginPage';
import MainLayout from '@/components/layout/MainLayout';
import AuthGuard from '@/components/layout/AuthGuard';
import DashboardPage from '@/pages/dashboard/DashboardPage';
import RoomStatusPage from '@/pages/room-status/RoomStatusPage';
import BookingListPage from '@/pages/bookings/BookingListPage';
import NewBookingPage from '@/pages/bookings/NewBookingPage';
import OverbookingPage from '@/pages/bookings/OverbookingPage';
import PricingPage from '@/pages/pricing/PricingPage';
import PricingRulesPage from '@/pages/pricing/PricingRulesPage';
import CompetitorPage from '@/pages/pricing/CompetitorPage';
import RevenuePage from '@/pages/revenue/RevenuePage';
import BudgetPage from '@/pages/revenue/BudgetPage';
import ReportsPage from '@/pages/revenue/ReportsPage';
import UserManagementPage from '@/pages/system/UserManagementPage';
import ChannelPage from '@/pages/system/ChannelPage';
import RoomTypePage from '@/pages/system/RoomTypePage';
import NotFoundPage from '@/pages/error/NotFoundPage';
import ForbiddenPage from '@/pages/error/ForbiddenPage';
import type { UserRole } from '@/types';

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}> = ({ children, allowedRoles }) => (
  <AuthGuard allowedRoles={allowedRoles}>
    {children}
  </AuthGuard>
);

const AppRouter: React.FC = () => {
  return (
    <ConfigProvider
      locale={zhCN}
      theme={{
        token: {
          colorPrimary: '#d4a853',
          colorInfo: '#3b6498',
          borderRadius: 8,
          fontFamily: 'Manrope, "PingFang SC", "Microsoft YaHei", sans-serif',
        },
        components: {
          Button: {
            primaryShadow: '0 2px 8px rgba(212, 168, 83, 0.3)',
          },
        },
      }}
    >
      <AntdApp>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/403" element={<ForbiddenPage />} />

            <Route
              path="/"
              element={
                <ProtectedRoute
                  allowedRoles={['reception', 'revenue', 'finance', 'general']}
                >
                  <MainLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/dashboard" replace />} />

              <Route
                path="dashboard"
                element={
                  <ProtectedRoute
                    allowedRoles={['reception', 'revenue', 'finance', 'general']}
                  >
                    <DashboardPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="room-status"
                element={
                  <ProtectedRoute allowedRoles={['reception', 'revenue', 'general']}>
                    <RoomStatusPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="bookings"
                element={
                  <ProtectedRoute allowedRoles={['reception', 'revenue', 'general']}>
                    <BookingListPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="bookings/new"
                element={
                  <ProtectedRoute allowedRoles={['reception', 'revenue', 'general']}>
                    <NewBookingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="bookings/overbooking"
                element={
                  <ProtectedRoute allowedRoles={['reception', 'revenue', 'general']}>
                    <OverbookingPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="pricing"
                element={
                  <ProtectedRoute allowedRoles={['revenue', 'general']}>
                    <PricingPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="pricing/rules"
                element={
                  <ProtectedRoute allowedRoles={['revenue', 'general']}>
                    <PricingRulesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="pricing/competitor"
                element={
                  <ProtectedRoute allowedRoles={['revenue', 'general']}>
                    <CompetitorPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="revenue"
                element={
                  <ProtectedRoute allowedRoles={['finance', 'general']}>
                    <RevenuePage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="revenue/budget"
                element={
                  <ProtectedRoute allowedRoles={['finance', 'general']}>
                    <BudgetPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="revenue/reports"
                element={
                  <ProtectedRoute allowedRoles={['finance', 'general']}>
                    <ReportsPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="system/users"
                element={
                  <ProtectedRoute allowedRoles={['general']}>
                    <UserManagementPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="system/channels"
                element={
                  <ProtectedRoute allowedRoles={['general']}>
                    <ChannelPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="system/rooms"
                element={
                  <ProtectedRoute allowedRoles={['revenue', 'general']}>
                    <RoomTypePage />
                  </ProtectedRoute>
                }
              />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AntdApp>
    </ConfigProvider>
  );
};

export default AppRouter;
