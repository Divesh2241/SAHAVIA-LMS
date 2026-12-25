import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { useApp } from '@/store/AppContext';
import { UserRole } from '@/types/domain';

export const ProtectedRoute: React.FC<{ allowed: UserRole[] }> = ({ allowed }) => {
  const { state } = useApp();
  if (!state.session) return <Navigate to="/login" replace />;
  if (!allowed.includes(state.session.role)) {
    return <Navigate to={`/${state.session.role}`} replace />;
  }
  return <Outlet />;
};
