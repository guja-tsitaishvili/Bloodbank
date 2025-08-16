import { useAppSelector } from '@/store/hooks';
import { selectRoles } from '@/features/auth/authSlice';
import type { Role } from '@/types/domain';

interface Props {
  anyOf?: Role[];
  children: React.ReactNode;
  fallback?: React.ReactNode;
}

export default function RoleGuard({ anyOf = [], children, fallback = null }: Props) {
  const roles = useAppSelector(selectRoles);
  if (!anyOf.length) return <>{children}</>;
  return roles.some(r => anyOf.includes(r)) ? <>{children}</> : <>{fallback}</>;
}
