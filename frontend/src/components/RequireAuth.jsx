// src/components/RequireAuth.jsx
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import { selectAuth } from '@/features/auth/authSlice';

export default function RequireAuth({ roles = [], children }) {
  const { user, roles: myRoles } = useSelector(selectAuth);
  const loc = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (roles.length && !roles.some(r => myRoles.includes(r))) {
    return <Navigate to="/unauthorized" replace />;
  }
  return children;
}
