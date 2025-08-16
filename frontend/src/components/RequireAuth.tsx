import { Navigate, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { selectAuth } from '@/features/auth/authSlice';
import type { Role } from '@/types/domain';
import type { ReactNode } from 'react';  // ← add this

interface Props {
  roles?: Role[];
  children: ReactNode;                   // ← change from JSX.Element
}

export default function RequireAuth({ roles = [], children }: Props) {
  const { user, roles: myRoles } = useAppSelector(selectAuth);
  const loc = useLocation();

  if (!user) return <Navigate to="/login" state={{ from: loc }} replace />;
  if (roles.length && !roles.some(r => myRoles.includes(r))) {
    return <Navigate to="/unauthorized" replace />;
  }
  return <>{children}</>;
}
