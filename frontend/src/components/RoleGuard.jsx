// src/components/RoleGuard.jsx
import { useSelector } from 'react-redux';
import { selectRoles } from '@/features/auth/authSlice';

export default function RoleGuard({ anyOf = [], children, fallback = null }) {
  const roles = useSelector(selectRoles);
  if (!anyOf.length) return children;
  return roles.some(r => anyOf.includes(r)) ? children : fallback;
}
