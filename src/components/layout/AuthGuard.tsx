import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import type { UserRole } from '@/types';
import ForbiddenPage from '@/pages/error/ForbiddenPage';

interface AuthGuardProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

const AuthGuard: React.FC<AuthGuardProps> = ({ children, allowedRoles }) => {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const hasPermission = (roles: UserRole[]): boolean => {
    if (!user) return false;
    return roles.includes(user.role);
  };

  if (allowedRoles && allowedRoles.length > 0 && !hasPermission(allowedRoles)) {
    return (
      <div className="min-h-screen w-full">
        <ForbiddenPage requiredRoles={allowedRoles} userRole={user?.role} />
      </div>
    );
  }

  return <>{children}</>;
};

export default AuthGuard;
